import { Handler } from '@netlify/functions';
import { supabase, jsonResponse, errorResponse, corsHeaders, localBooks, localBookPages, localCreationSteps } from './utils';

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
    // START-WITH-IMAGE
    // ------------------------------------------------------------------------
    if (action === 'start-with-image') {
      const { image } = body;
      const bookId = "b_" + Math.random().toString(36).substring(2, 15);
      const publicToken = "pub_" + Math.random().toString(36).substring(2, 12);
      const privateToken = "priv_" + Math.random().toString(36).substring(2, 12);

      let imagePath = "";
      let imageUrl = "https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=600&auto=format&fit=crop";

      if (image) {
        if (image.startsWith("data:")) {
          const parts = image.split(";base64,");
          const base64Data = parts[1];
          
          if (supabase) {
            try {
              const fileBuffer = Buffer.from(base64Data, 'base64');
              imagePath = `references/${bookId}_${Date.now()}.png`;
              
              const { error: uploadError } = await supabase.storage
                .from('child-reference-images')
                .upload(imagePath, fileBuffer, {
                  contentType: 'image/png',
                  upsert: true
                });

              if (!uploadError) {
                const { data: urlData } = supabase.storage
                  .from('child-reference-images')
                  .getPublicUrl(imagePath);
                imageUrl = urlData.publicUrl;
              } else {
                console.error("Supabase Storage upload failed:", uploadError);
                imageUrl = image; // fallback to raw base64 in DB
              }
            } catch (err) {
              console.error("Image parsing error:", err);
              imageUrl = image;
            }
          } else {
            imageUrl = image;
            imagePath = `local-ref-${bookId}.png`;
          }
        } else {
          imageUrl = image;
        }
      }

      const defaultBookData = {
        id: bookId,
        public_token: publicToken,
        private_token: privateToken,
        child_reference_image_url: imageUrl,
        child_reference_image_path: imagePath,
        status: 'draft_image_uploaded',
        generation_step: 'Image successfully uploaded!',
        child_name: 'Your Little One',
        child_age: 5,
        customer_email: 'guest@mebook.ai',
        child_details: {
          pronouns: 'they/them',
          hairColor: 'Brown',
          skinTone: 'Light',
          eyeColor: 'Brown',
          favoriteColor: 'Indigo',
          traits: ['Kind', 'Inquisitive']
        },
        story_settings: {
          language: 'English',
          theme: 'adventure',
          tone: 'magical',
          moral: 'Curiosity is a wonderful key',
          pageCount: 8,
          readingAgeLevel: '4-6 years',
          style: 'Watercolor Storybook',
          coverTitle: 'A Beautiful Dream Storybook',
          parentEmail: 'guest@mebook.ai'
        },
        title: 'A Beautiful Dream Storybook',
        dedication: 'For you, with all my heart.',
        language: 'English',
        cover_image_url: imageUrl,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      if (supabase) {
        const { data, error } = await supabase.from('books').insert(defaultBookData).select().single();
        if (error) return errorResponse(error.message, 500);
        return jsonResponse(data, 201);
      } else {
        localBooks.push(defaultBookData as any);
        localCreationSteps.push({
          id: "step_" + Math.random().toString(36).substring(2, 9),
          book_id: bookId,
          step_key: 'image_upload',
          step_data: { imageUrl, imagePath },
          completed_at: new Date().toISOString(),
          created_at: new Date().toISOString()
        } as any);
        return jsonResponse(defaultBookData, 201);
      }
    }

    // Retrieve Book ID from body or query
    const bookId = body.bookId || event.queryStringParameters?.bookId || event.queryStringParameters?.idOrToken;
    if (!bookId) {
      return errorResponse("Missing bookId or idOrToken", 400);
    }

    // ------------------------------------------------------------------------
    // SELECT-THEME
    // ------------------------------------------------------------------------
    if (action === 'select-theme') {
      const { themeId } = body;
      if (!themeId) return errorResponse("Missing themeId in request", 400);

      if (supabase) {
        const { data: themeData } = await supabase.from('book_themes').select('name, slug').eq('id', themeId).single();
        const { data: currentBook } = await supabase.from('books').select('story_settings').eq('id', bookId).single();
        
        const updatedSettings = {
          ...(currentBook?.story_settings || {}),
          theme: themeData?.slug || "adventure"
        };

        const { data, error } = await supabase.from('books').update({
          theme_id: themeId,
          story_settings: updatedSettings,
          status: 'draft_theme_selected',
          generation_step: `Theme set to: ${themeData?.name || 'Selected Theme'}`,
          updated_at: new Date().toISOString()
        }).eq('id', bookId).select().single();

        if (error) return errorResponse(error.message, 500);
        return jsonResponse(data);
      } else {
        const book = localBooks.find(b => b.id === bookId);
        if (!book) return errorResponse("Book not found in memory", 404);
        book.theme_id = themeId;
        book.status = 'draft_theme_selected';
        book.generation_step = `Theme set to: ${themeId}`;
        book.updated_at = new Date().toISOString();
        return jsonResponse(book);
      }
    }

    // ------------------------------------------------------------------------
    // SELECT-STORYLINE
    // ------------------------------------------------------------------------
    if (action === 'select-storyline') {
      const { storylineId } = body;
      if (!storylineId) return errorResponse("Missing storylineId", 400);

      if (supabase) {
        const { data: slData } = await supabase.from('storylines').select('title, moral, default_page_count').eq('id', storylineId).single();
        const { data: currentBook } = await supabase.from('books').select('story_settings').eq('id', bookId).single();
        
        const updatedSettings = {
          ...(currentBook?.story_settings || {}),
          moral: slData?.moral || "",
          pageCount: slData?.default_page_count || 8
        };

        const { data, error } = await supabase.from('books').update({
          storyline_id: storylineId,
          status: 'draft_storyline_selected',
          story_settings: updatedSettings,
          generation_step: `Storyline configured: "${slData?.title || 'Selected story'}"`,
          updated_at: new Date().toISOString()
        }).eq('id', bookId).select().single();

        if (error) return errorResponse(error.message, 500);
        return jsonResponse(data);
      } else {
        const book = localBooks.find(b => b.id === bookId);
        if (!book) return errorResponse("Book not found", 404);
        book.storyline_id = storylineId;
        book.status = 'draft_storyline_selected';
        book.updated_at = new Date().toISOString();
        return jsonResponse(book);
      }
    }

    // ------------------------------------------------------------------------
    // CHILD-DETAILS
    // ------------------------------------------------------------------------
    if (action === 'child-details') {
      const { 
        child_name, 
        child_age, 
        pronouns, 
        hairColor, 
        skinTone, 
        eyeColor, 
        favoriteColor, 
        personalityTraits, // array of strings
        customer_email,
        dedication
      } = body;

      if (!child_name || !customer_email) {
        return errorResponse("Missing required child name or customer email", 400);
      }

      const childDetails = {
        pronouns: pronouns || "they/them",
        hairColor: hairColor || "Brown",
        skinTone: skinTone || "Light",
        eyeColor: eyeColor || "Brown",
        favoriteColor: favoriteColor || "Indigo",
        traits: personalityTraits || []
      };

      // Upsert customer profile
      if (supabase) {
        try {
          await supabase.from('customers').upsert({
            email: customer_email.toLowerCase(),
            name: `${child_name}'s Parent`,
            updated_at: new Date().toISOString()
          }, { onConflict: 'email' });
        } catch (err) {
          console.error("Failed to upsert customer:", err);
        }

        const { data: currentBook } = await supabase.from('books').select('story_settings').eq('id', bookId).single();
        const updatedSettings = {
          ...(currentBook?.story_settings || {}),
          parentEmail: customer_email,
          coverTitle: `${child_name}'s Magical Book`
        };

        const { data, error } = await supabase.from('books').update({
          child_name,
          child_age: parseInt(child_age || 5, 10),
          customer_email: customer_email.toLowerCase(),
          child_details: childDetails,
          dedication: dedication || `For ${child_name}`,
          story_settings: updatedSettings,
          status: 'draft_child_details_completed',
          generation_step: `Child details submitted: ${child_name}`,
          updated_at: new Date().toISOString()
        }).eq('id', bookId).select().single();

        if (error) return errorResponse(error.message, 500);
        return jsonResponse(data);
      } else {
        const book = localBooks.find(b => b.id === bookId);
        if (!book) return errorResponse("Book not found", 404);
        book.child_name = child_name;
        book.child_age = parseInt(child_age || 5, 10);
        book.customer_email = customer_email.toLowerCase();
        book.child_details = childDetails as any;
        book.dedication = dedication || `For ${child_name}`;
        book.status = 'draft_child_details_completed';
        book.updated_at = new Date().toISOString();
        return jsonResponse(book);
      }
    }

    // ------------------------------------------------------------------------
    // SELECT-STYLE
    // ------------------------------------------------------------------------
    if (action === 'select-style') {
      const { styleId } = body;
      if (!styleId) return errorResponse("Missing styleId", 400);

      if (supabase) {
        const { data: styleData } = await supabase.from('illustration_styles').select('name').eq('id', styleId).single();
        const { data: currentBook } = await supabase.from('books').select('story_settings').eq('id', bookId).single();
        
        const updatedSettings = {
          ...(currentBook?.story_settings || {}),
          style: styleData?.name || "Watercolor Storybook"
        };

        const { data, error } = await supabase.from('books').update({
          illustration_style_id: styleId,
          story_settings: updatedSettings,
          status: 'draft_style_selected',
          generation_step: `Illustration style configured: ${styleData?.name || 'Selected style'}`,
          updated_at: new Date().toISOString()
        }).eq('id', bookId).select().single();

        if (error) return errorResponse(error.message, 500);
        return jsonResponse(data);
      } else {
        const book = localBooks.find(b => b.id === bookId);
        if (!book) return errorResponse("Book not found", 404);
        book.illustration_style_id = styleId;
        book.status = 'draft_style_selected';
        book.updated_at = new Date().toISOString();
        return jsonResponse(book);
      }
    }

    // ------------------------------------------------------------------------
    // GET-BOOK
    // ------------------------------------------------------------------------
    if (action === 'get-book') {
      if (supabase) {
        const { data: book, error } = await supabase
          .from('books')
          .select('*')
          .or(`id.eq.${bookId},public_token.eq.${bookId},private_token.eq.${bookId}`)
          .single();

        if (error || !book) {
          return errorResponse("Book not found", 404);
        }

        const { data: pages } = await supabase
          .from('book_pages')
          .select('*')
          .eq('book_id', book.id)
          .order('page_number', { ascending: true });

        return jsonResponse({
          book,
          pages: pages || []
        });
      } else {
        const book = localBooks.find(b => b.id === bookId || b.public_token === bookId || b.private_token === bookId);
        if (!book) return errorResponse("Book not found", 404);
        const pages = localBookPages.filter(p => p.book_id === book.id).sort((a, b) => a.page_number - b.page_number);
        return jsonResponse({ book, pages });
      }
    }

    // ------------------------------------------------------------------------
    // UPDATE-BOOK
    // ------------------------------------------------------------------------
    if (action === 'update-book') {
      const { title, dedication } = body;
      if (supabase) {
        const { error } = await supabase
          .from('books')
          .update({ title, dedication, updated_at: new Date().toISOString() })
          .eq('id', bookId);
        if (error) return errorResponse(error.message, 500);
        return jsonResponse({ success: true });
      } else {
        const book = localBooks.find(b => b.id === bookId);
        if (!book) return errorResponse("Book not found", 404);
        if (title !== undefined) book.title = title;
        if (dedication !== undefined) book.dedication = dedication;
        book.updated_at = new Date().toISOString();
        return jsonResponse({ success: true });
      }
    }

    // ------------------------------------------------------------------------
    // UPDATE-PAGE
    // ------------------------------------------------------------------------
    if (action === 'update-page') {
      const { pageId, page_text } = body;
      if (!pageId) return errorResponse("Missing pageId", 400);
      if (supabase) {
        const { error } = await supabase
          .from('book_pages')
          .update({ page_text, updated_at: new Date().toISOString() })
          .eq('id', pageId);
        if (error) return errorResponse(error.message, 500);
        return jsonResponse({ success: true });
      } else {
        const page = localBookPages.find(p => p.id === pageId);
        if (!page) return errorResponse("Page not found", 404);
        page.page_text = page_text;
        page.updated_at = new Date().toISOString();
        return jsonResponse({ success: true });
      }
    }

    return errorResponse("Invalid action parameter", 400);
  } catch (err: any) {
    console.error("Books handler error:", err);
    return errorResponse(err.message || "Internal Server Error", 500);
  }
};
