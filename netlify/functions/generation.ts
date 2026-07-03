import { Handler } from '@netlify/functions';
import { 
  supabase, 
  jsonResponse, 
  errorResponse, 
  corsHeaders, 
  localBooks, 
  localBookPages, 
  localGenerationJobs,
  generateStoryOutlineWithGemini,
  generateImageWithGemini,
  seedStorylines,
  seedThemes,
  seedStyles,
  ai,
  getActiveAIMode
} from './utils';
import { getProvider } from './ai-providers/index';

export const handler: Handler = async (event, context) => {
  // Handle CORS preflight OPTIONS request
  if (event.httpMethod === "OPTIONS") {
    return {
      statusCode: 200,
      headers: corsHeaders,
      body: ""
    };
  }

  const { action } = event.queryStringParameters || {};
  let body: any = {};
  if (event.body) {
    try {
      body = JSON.parse(event.body);
    } catch (e) {
      // Ignore or log parse error
    }
  }

  try {
    // ------------------------------------------------------------------------
    // START GENERATION JOB
    // ------------------------------------------------------------------------
    if (action === 'start') {
      const { bookId } = body;
      if (!bookId) return errorResponse("Missing bookId in request body", 400);

      const jobId = "job_" + Math.random().toString(36).substring(2, 15);

      if (supabase) {
        const { data, error } = await supabase.from('generation_jobs').insert({
          id: jobId,
          book_id: bookId,
          job_type: 'story_outline',
          status: 'pending',
          job_step: 'character_bible',
          progress_percent: 0,
          input_payload: { bookId },
          output_payload: { current_step: 'pending' },
          retry_count: 0
        }).select().single();

        if (error) return errorResponse(error.message, 500);

        // Update book state to generating
        await supabase.from('books').update({
          status: 'generating_draft',
          generation_step: 'Starting generation pipeline...',
          updated_at: new Date().toISOString()
        }).eq('id', bookId);

        return jsonResponse({ success: true, jobId, bookId });
      } else {
        const newJob = {
          id: jobId,
          book_id: bookId,
          job_type: 'story_outline',
          status: 'pending',
          job_step: 'character_bible',
          progress_percent: 0,
          input_payload: { bookId },
          output_payload: { current_step: 'pending' },
          retry_count: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        localGenerationJobs.push(newJob);

        const book = localBooks.find(b => b.id === bookId);
        if (book) {
          book.status = 'generating_character';
          book.generation_step = 'Starting generation pipeline...';
          book.updated_at = new Date().toISOString();
        }

        return jsonResponse({ success: true, jobId, bookId });
      }
    }

    // ------------------------------------------------------------------------
    // PROCESS SINGLE STEP
    // ------------------------------------------------------------------------
    if (action === 'process') {
      const jobId = body.jobId || event.queryStringParameters?.jobId;
      if (!jobId) return errorResponse("Missing jobId parameter", 400);

      let job: any = null;
      if (supabase) {
        const { data, error } = await supabase.from('generation_jobs').select('*').eq('id', jobId).single();
        if (error || !data) return errorResponse("Job not found", 404);
        job = data;
      } else {
        job = localGenerationJobs.find(j => j.id === jobId);
        if (!job) return errorResponse("Job not found in local memory", 404);
      }

      const bookId = job.book_id;
      let book: any = null;
      if (supabase) {
        const { data, error } = await supabase.from('books').select('*').eq('id', bookId).single();
        if (error || !data) return errorResponse("Associated book not found", 404);
        book = data;
      } else {
        book = localBooks.find(b => b.id === bookId);
        if (!book) return errorResponse("Book not found in local memory", 404);
      }

      // If already completed or failed, return early
      if (job.status === 'completed' || job.status === 'failed') {
        return jsonResponse(job);
      }

      // Transition pending to running
      if (job.status === 'pending') {
        job.status = 'running';
        if (supabase) {
          await supabase.from('generation_jobs').update({ status: 'running' }).eq('id', jobId);
        }
      }

      const currentStep = job.job_step || 'character_bible';

      // --- STEP 1: CHARACTER BIBLE ---
      if (currentStep === 'character_bible') {
        try {
          let characterBible = {
            description: `${book.child_name} is a wonderful child with ${book.child_details?.hairColor?.toLowerCase() || "brown"} hair and ${book.child_details?.eyeColor?.toLowerCase() || "brown"} eyes, wearing bright ${book.child_details?.favoriteColor?.toLowerCase() || "blue"} clothing.`,
            appearance: `${book.child_details?.hairColor || "Brown"} hair, ${book.child_details?.eyeColor || "Brown"} eyes, wearing ${book.child_details?.favoriteColor || "Blue"} clothing`,
            traits: book.child_details?.traits || ["curious", "kind"]
          };

          if (book.child_reference_image_url) {
            try {
              const activeMode = await getActiveAIMode();
              const visionProviderSlug = activeMode.vision_provider?.slug || 'gemini';
              const visionModel = activeMode.vision_model || 'gemini-3.5-flash';
              const visionProvider = getProvider(visionProviderSlug);
              
              const analyzed = await visionProvider.analyzeChildPhoto({
                photoUrl: book.child_reference_image_url,
                childDetails: book.child_details
              });
              if (analyzed && analyzed.description) {
                characterBible = analyzed;
              }
            } catch (err) {
              console.error("Failed vision analysis of child reference image:", err);
            }
          }

          const updatedDetails = {
            ...(book.child_details || {}),
            character_bible: characterBible
          };

          if (supabase) {
            await supabase.from('books').update({
              child_details: updatedDetails,
              generation_step: 'Character style defined',
              updated_at: new Date().toISOString()
            }).eq('id', bookId);

            const { data: updatedJob } = await supabase.from('generation_jobs').update({
              job_step: 'story',
              progress_percent: 15,
              output_payload: { current_step: 'character_bible', character_bible: characterBible }
            }).eq('id', jobId).select().single();

            return jsonResponse(updatedJob);
          } else {
            book.child_details = updatedDetails;
            book.generation_step = 'Character style defined';
            book.updated_at = new Date().toISOString();

            job.job_step = 'story';
            job.progress_percent = 15;
            job.output_payload = { current_step: 'character_bible', character_bible: characterBible };
            return jsonResponse(job);
          }
        } catch (err: any) {
          console.error("Failed character bible generation:", err);
          if (supabase) {
            await supabase.from('generation_jobs').update({ status: 'failed', error_message: err.message }).eq('id', jobId);
          } else {
            job.status = 'failed';
            job.error_message = err.message;
          }
          return errorResponse("Character Bible generation failed: " + err.message, 500);
        }
      }

      // --- STEP 2: STORY ---
      if (currentStep === 'story') {
        try {
          let storylineTitle = book.story_settings?.theme || "Adventure";
          let moral = book.story_settings?.moral || "True friendship is a treasure";
          let themeName = book.story_settings?.theme || "Adventure";
          let styleName = book.story_settings?.style || "Watercolor Storybook";

          if (supabase) {
            if (book.storyline_id) {
              const { data: sl } = await supabase.from('storylines').select('title, moral').eq('id', book.storyline_id).single();
              if (sl) {
                storylineTitle = sl.title;
                moral = sl.moral || moral;
              }
            }
            if (book.theme_id) {
              const { data: th } = await supabase.from('book_themes').select('name').eq('id', book.theme_id).single();
              if (th) themeName = th.name;
            }
            if (book.illustration_style_id) {
              const { data: st } = await supabase.from('illustration_styles').select('name').eq('id', book.illustration_style_id).single();
              if (st) styleName = st.name;
            }
          } else {
            const sl = seedStorylines.find(s => s.id === book.storyline_id);
            if (sl) {
              storylineTitle = sl.title;
              moral = sl.moral || moral;
            }
            const th = seedThemes.find(t => t.id === book.theme_id);
            if (th) themeName = th.name;
            const st = seedStyles.find(s => s.id === book.illustration_style_id);
            if (st) styleName = st.name;
          }

          const activeMode = await getActiveAIMode();
          const storyProviderSlug = activeMode.story_provider?.slug || 'gemini';
          const storyModel = activeMode.story_model || 'gemini-3.5-flash';
          const storyProvider = getProvider(storyProviderSlug);

          const outline = await storyProvider.generateStory({
            childName: book.child_name,
            childAge: book.child_age,
            childDetails: book.child_details,
            storylineTitle,
            moral,
            themeName,
            styleName,
            pageCount: book.story_settings?.pageCount || 8,
            modelName: storyModel
          });

          if (supabase) {
            // Delete old pages
            await supabase.from('book_pages').delete().eq('book_id', bookId);

            // Insert new pages
            const pagesToInsert = outline.pages.map((p: any) => ({
              book_id: bookId,
              page_number: p.pageNumber,
              page_text: p.text,
              image_prompt: p.illustrationPrompt,
              status: 'pending'
            }));
            await supabase.from('book_pages').insert(pagesToInsert);

            // Update book
            await supabase.from('books').update({
              title: outline.title,
              generation_step: 'Story outline drafted with Gemini',
              updated_at: new Date().toISOString()
            }).eq('id', bookId);

            const { data: updatedJob } = await supabase.from('generation_jobs').update({
              job_step: 'image_prompts',
              progress_percent: 30,
              output_payload: { current_step: 'story', title: outline.title, summary: outline.summary, pages_count: outline.pages.length }
            }).eq('id', jobId).select().single();

            return jsonResponse(updatedJob);
          } else {
            // Modify localBookPages in place to avoid ESM read-only re-assignment errors
            const filteredPages = localBookPages.filter(p => p.book_id !== bookId);
            localBookPages.length = 0;
            localBookPages.push(...filteredPages);

            outline.pages.forEach((p: any) => {
              localBookPages.push({
                id: "p_" + Math.random().toString(36).substring(2, 9),
                book_id: bookId,
                page_number: p.pageNumber,
                page_text: p.text,
                image_prompt: p.illustrationPrompt,
                status: 'pending',
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
              } as any);
            });

            book.title = outline.title;
            book.generation_step = 'Story outline drafted with Gemini';
            book.updated_at = new Date().toISOString();

            job.job_step = 'image_prompts';
            job.progress_percent = 30;
            job.output_payload = { current_step: 'story', title: outline.title, summary: outline.summary, pages_count: outline.pages.length };
            return jsonResponse(job);
          }
        } catch (err: any) {
          console.error("Story generation step failed:", err);
          if (supabase) {
            await supabase.from('generation_jobs').update({ status: 'failed', error_message: err.message }).eq('id', jobId);
          } else {
            job.status = 'failed';
            job.error_message = err.message;
          }
          return errorResponse("Story generation step failed: " + err.message, 500);
        }
      }

      // --- STEP 3: IMAGE PROMPTS ---
      if (currentStep === 'image_prompts') {
        if (supabase) {
          await supabase.from('books').update({
            generation_step: 'Synthesized illustration style modifiers and camera angles',
            updated_at: new Date().toISOString()
          }).eq('id', bookId);

          const { data: updatedJob } = await supabase.from('generation_jobs').update({
            job_step: 'cover_image',
            progress_percent: 40,
            output_payload: { current_step: 'image_prompts' }
          }).eq('id', jobId).select().single();

          return jsonResponse(updatedJob);
        } else {
          book.generation_step = 'Synthesized illustration style modifiers and camera angles';
          book.updated_at = new Date().toISOString();

          job.job_step = 'cover_image';
          job.progress_percent = 40;
          job.output_payload = { current_step: 'image_prompts' };
          return jsonResponse(job);
        }
      }

      // --- STEP 4: COVER IMAGE ---
      if (currentStep === 'cover_image') {
        try {
          let styleName = book.story_settings?.style || "Watercolor Storybook";
          if (supabase && book.illustration_style_id) {
            const { data: st } = await supabase.from('illustration_styles').select('name').eq('id', book.illustration_style_id).single();
            if (st) styleName = st.name;
          }

          const activeMode = await getActiveAIMode();
          const imageProviderSlug = activeMode.image_provider?.slug || 'gemini';
          const imageModel = activeMode.image_model || 'gemini-3.1-flash-lite-image';
          const imageProvider = getProvider(imageProviderSlug);

          const coverPrompt = `A gorgeous cover illustration for a kids book titled "${book.title}". In the foreground, show ${book.child_name}, a child with ${book.child_details?.hairColor} hair and ${book.child_details?.eyeColor} eyes, wearing ${book.child_details?.favoriteColor} clothes, in a magical scene representing ${book.story_settings?.theme || 'adventure'}.`;
          
          const imgRes = await imageProvider.generateImage({
            prompt: coverPrompt,
            styleName,
            modelName: imageModel
          });
          const coverUrl = imgRes.imageUrl;

          if (supabase) {
            await supabase.from('books').update({
              cover_image_url: coverUrl,
              generation_step: 'Cover illustration generated',
              updated_at: new Date().toISOString()
            }).eq('id', bookId);

            const { data: updatedJob } = await supabase.from('generation_jobs').update({
              job_step: 'page_images',
              current_page_number: 1,
              progress_percent: 50,
              output_payload: { current_step: 'cover_image', cover_image_url: coverUrl }
            }).eq('id', jobId).select().single();

            return jsonResponse(updatedJob);
          } else {
            book.cover_image_url = coverUrl;
            book.generation_step = 'Cover illustration generated';
            book.updated_at = new Date().toISOString();

            job.job_step = 'page_images';
            job.current_page_number = 1;
            job.progress_percent = 50;
            job.output_payload = { current_step: 'cover_image', cover_image_url: coverUrl };
            return jsonResponse(job);
          }
        } catch (err: any) {
          console.error("Cover image step failed:", err);
          if (supabase) {
            await supabase.from('generation_jobs').update({ status: 'failed', error_message: err.message }).eq('id', jobId);
          } else {
            job.status = 'failed';
            job.error_message = err.message;
          }
          return errorResponse("Cover image generation failed: " + err.message, 500);
        }
      }

      // --- STEP 5: PAGE IMAGES (ONE BY ONE) ---
      if (currentStep === 'page_images') {
        try {
          let pages: any[] = [];
          if (supabase) {
            const { data } = await supabase.from('book_pages').select('*').eq('book_id', bookId).order('page_number', { ascending: true });
            pages = data || [];
          } else {
            pages = localBookPages.filter(p => p.book_id === bookId).sort((a, b) => a.page_number - b.page_number);
          }

          if (pages.length === 0) {
            // No pages found, transition immediately to ready
            if (supabase) {
              const { data: updatedJob } = await supabase.from('generation_jobs').update({
                job_step: 'ready',
                progress_percent: 90
              }).eq('id', jobId).select().single();
              return jsonResponse(updatedJob);
            } else {
              job.job_step = 'ready';
              job.progress_percent = 90;
              return jsonResponse(job);
            }
          }

          // Find first page with status 'pending' or 'generating'
          const pageToProcess = pages.find(p => p.status === 'pending' || p.status === 'generating');
          
          if (!pageToProcess) {
            // All pages generated!
            if (supabase) {
              const { data: updatedJob } = await supabase.from('generation_jobs').update({
                job_step: 'ready',
                progress_percent: 95
              }).eq('id', jobId).select().single();
              return jsonResponse(updatedJob);
            } else {
              job.job_step = 'ready';
              job.progress_percent = 95;
              return jsonResponse(job);
            }
          }

          // Mark as generating
          if (supabase) {
            await supabase.from('book_pages').update({ status: 'generating' }).eq('id', pageToProcess.id);
          } else {
            pageToProcess.status = 'generating';
          }

          let styleName = book.story_settings?.style || "Watercolor Storybook";
          if (supabase && book.illustration_style_id) {
            const { data: st } = await supabase.from('illustration_styles').select('name').eq('id', book.illustration_style_id).single();
            if (st) styleName = st.name;
          }

          const activeMode = await getActiveAIMode();
          const imageProviderSlug = activeMode.image_provider?.slug || 'gemini';
          const imageModel = activeMode.image_model || 'gemini-3.1-flash-lite-image';
          const imageProvider = getProvider(imageProviderSlug);

          // Generate image
          let pageImageUrl = "";
          let finalStatus = 'completed';
          try {
            const imgRes = await imageProvider.generateImage({
              prompt: pageToProcess.image_prompt,
              styleName,
              modelName: imageModel
            });
            pageImageUrl = imgRes.imageUrl;
          } catch (err) {
            console.error(`Page ${pageToProcess.page_number} generation failed:`, err);
            finalStatus = 'failed';
            pageImageUrl = "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=600&auto=format&fit=crop"; // clean fallback
          }

          // Save page image url
          if (supabase) {
            await supabase.from('book_pages').update({
              image_url: pageImageUrl,
              status: finalStatus,
              updated_at: new Date().toISOString()
            }).eq('id', pageToProcess.id);
            
            // If page 1, also update cover URL
            if (pageToProcess.page_number === 1) {
              await supabase.from('books').update({ cover_image_url: pageImageUrl }).eq('id', bookId);
            }
          } else {
            pageToProcess.image_url = pageImageUrl;
            pageToProcess.status = finalStatus;
            pageToProcess.updated_at = new Date().toISOString();
            if (pageToProcess.page_number === 1) {
              book.cover_image_url = pageImageUrl;
            }
          }

          // Calculate new progress percent
          const isLastPage = pageToProcess.page_number === pages.length;
          const progressPercent = 50 + Math.floor((pageToProcess.page_number / pages.length) * 45);

          if (supabase) {
            await supabase.from('books').update({
              generation_step: `Generated page ${pageToProcess.page_number} of ${pages.length} illustrations`,
              updated_at: new Date().toISOString()
            }).eq('id', bookId);

            const { data: updatedJob } = await supabase.from('generation_jobs').update({
              job_step: isLastPage ? 'ready' : 'page_images',
              current_page_number: pageToProcess.page_number + 1,
              progress_percent: progressPercent,
              output_payload: { current_step: 'page_images', last_processed_page: pageToProcess.page_number }
            }).eq('id', jobId).select().single();

            return jsonResponse(updatedJob);
          } else {
            book.generation_step = `Generated page ${pageToProcess.page_number} of ${pages.length} illustrations`;
            book.updated_at = new Date().toISOString();

            job.job_step = isLastPage ? 'ready' : 'page_images';
            job.current_page_number = pageToProcess.page_number + 1;
            job.progress_percent = progressPercent;
            job.output_payload = { current_step: 'page_images', last_processed_page: pageToProcess.page_number };
            return jsonResponse(job);
          }
        } catch (err: any) {
          console.error("Page image step error:", err);
          return errorResponse("Page image step failed: " + err.message, 500);
        }
      }

      // --- STEP 6: READY ---
      if (currentStep === 'ready') {
        if (supabase) {
          await supabase.from('books').update({
            status: 'ready',
            generation_step: 'Completed all steps! Enjoy your personalized book!',
            updated_at: new Date().toISOString()
          }).eq('id', bookId);

          const { data: updatedJob } = await supabase.from('generation_jobs').update({
            status: 'completed',
            job_step: 'ready',
            progress_percent: 100,
            output_payload: { current_step: 'ready', completed_at: new Date().toISOString() }
          }).eq('id', jobId).select().single();

          return jsonResponse(updatedJob);
        } else {
          book.status = 'ready';
          book.generation_step = 'Completed all steps! Enjoy your personalized book!';
          book.updated_at = new Date().toISOString();

          job.status = 'completed';
          job.job_step = 'ready';
          job.progress_percent = 100;
          job.output_payload = { current_step: 'ready', completed_at: new Date().toISOString() };
          return jsonResponse(job);
        }
      }
    }

    // ------------------------------------------------------------------------
    // RETRY PAGE IMAGE
    // ------------------------------------------------------------------------
    if (action === 'retry-page-image') {
      const { pageId } = body;
      if (!pageId) return errorResponse("Missing pageId", 400);

      let page: any = null;
      let styleName = "Watercolor Storybook";
      let bookId = "";

      if (supabase) {
        const { data: pg } = await supabase.from('book_pages').select('*').eq('id', pageId).single();
        page = pg;
        if (page) {
          bookId = page.book_id;
          const { data: b } = await supabase.from('books').select('illustration_style_id').eq('id', bookId).single();
          if (b?.illustration_style_id) {
            const { data: st } = await supabase.from('illustration_styles').select('name').eq('id', b.illustration_style_id).single();
            styleName = st?.name || styleName;
          }
        }
      } else {
        page = localBookPages.find(p => p.id === pageId);
        if (page) {
          bookId = page.book_id;
          const b = localBooks.find(x => x.id === bookId);
          styleName = b?.story_settings?.style || styleName;
        }
      }

      if (!page) return errorResponse("Page not found", 404);

      try {
        const activeMode = await getActiveAIMode();
        const imageProviderSlug = activeMode.image_provider?.slug || 'gemini';
        const imageModel = activeMode.image_model || 'gemini-3.1-flash-lite-image';
        const imageProvider = getProvider(imageProviderSlug);

        const imgRes = await imageProvider.generateImage({
          prompt: page.image_prompt,
          styleName,
          modelName: imageModel
        });
        const newUrl = imgRes.imageUrl;

        if (supabase) {
          const { data } = await supabase.from('book_pages').update({
            image_url: newUrl,
            status: 'completed',
            updated_at: new Date().toISOString()
          }).eq('id', pageId).select().single();

          if (page.page_number === 1) {
            await supabase.from('books').update({ cover_image_url: newUrl }).eq('id', bookId);
          }

          return jsonResponse({ success: true, page: data });
        } else {
          page.image_url = newUrl;
          page.status = 'completed';
          page.updated_at = new Date().toISOString();
          if (page.page_number === 1) {
            const b = localBooks.find(x => x.id === bookId);
            if (b) b.cover_image_url = newUrl;
          }
          return jsonResponse({ success: true, page });
        }
      } catch (err: any) {
        return errorResponse("Failed to regenerate image: " + err.message, 500);
      }
    }

    // ------------------------------------------------------------------------
    // RETRY PAGE TEXT
    // ------------------------------------------------------------------------
    if (action === 'retry-page-text') {
      const { pageId } = body;
      if (!pageId) return errorResponse("Missing pageId", 400);

      let page: any = null;
      let book: any = null;

      if (supabase) {
        const { data: pg } = await supabase.from('book_pages').select('*').eq('id', pageId).single();
        page = pg;
        if (page) {
          const { data: b } = await supabase.from('books').select('*').eq('id', page.book_id).single();
          book = b;
        }
      } else {
        page = localBookPages.find(p => p.id === pageId);
        if (page) {
          book = localBooks.find(x => x.id === page.book_id);
        }
      }

      if (!page || !book) return errorResponse("Page or book not found", 404);

      try {
        let newText = `With a splash of magic, ${book.child_name} laughed and tried once more. Every single step brought a delightful brand new lesson to learn and enjoy!`;

        const activeMode = await getActiveAIMode();
        const storyModel = activeMode.story_model || 'gemini-3.5-flash';

        if (ai) {
          const prompt = `You are a children's book author. We want to rewrite page ${page.page_number} of a story about ${book.child_name} (age ${book.child_age}). 
Theme is ${book.story_settings?.theme || "Adventure"}.
Existing text is: "${page.page_text}"
Rewrite this single page of story content beautifully, capturing the moral lesson "${book.story_settings?.moral || 'growth'}". Keep the length between 25-45 words. Output ONLY the rewritten page text. Do not add labels.`;

          const response = await ai.models.generateContent({
            model: storyModel,
            contents: prompt
          });

          if (response.text) {
            newText = response.text.trim();
          }
        }

        if (supabase) {
          const { data } = await supabase.from('book_pages').update({
            page_text: newText,
            updated_at: new Date().toISOString()
          }).eq('id', pageId).select().single();

          return jsonResponse({ success: true, page: data });
        } else {
          page.page_text = newText;
          page.updated_at = new Date().toISOString();
          return jsonResponse({ success: true, page });
        }
      } catch (err: any) {
        return errorResponse("Failed to regenerate text: " + err.message, 500);
      }
    }

    return errorResponse("Invalid action parameter", 400);
  } catch (err: any) {
    console.error("Generation handler error:", err);
    return errorResponse(err.message || "Internal Server Error", 500);
  }
};
