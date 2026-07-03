import { Handler } from '@netlify/functions';
import { 
  supabase, 
  jsonResponse, 
  errorResponse, 
  corsHeaders, 
  verifyAdmin,
  localBooks, 
  localGenerationJobs,
  localCustomers,
  seedThemes,
  seedStorylines,
  seedStyles,
  localAIProviders,
  localAIModes
} from './utils';

// Shared local configuration and in-memory mock datasets
let pricingSettings = {
  digitalPdfPrice: 12.99,
  printReadyPdfPrice: 24.99,
  premiumPackagePrice: 34.99,
  defaultPageCount: 8,
  supportedLanguages: ["English", "Spanish", "French", "German", "Japanese", "Portuguese"],
};

let localOrders: any[] = [];
let localPromptTemplates: any[] = [
  {
    id: "p1",
    name: "Story Outline Generator",
    type: "story_outline",
    content: "Create a captivating children's story outline...",
    version: 1,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

export const handler: Handler = async (event, context) => {
  // Handle CORS preflight OPTIONS request
  if (event.httpMethod === "OPTIONS") {
    return {
      statusCode: 200,
      headers: corsHeaders,
      body: ""
    };
  }

  // Admin routes protection check
  const isAdmin = await verifyAdmin(event.headers);
  if (!isAdmin) {
    return errorResponse("Unauthorized. Missing or invalid Supabase Admin credentials in Authorization header.", 401);
  }

  const { action, id } = event.queryStringParameters || {};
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
    // GET ACTIONS
    // ------------------------------------------------------------------------
    if (event.httpMethod === 'GET') {
      if (action === 'metrics') {
        let booksCount = 0;
        let paidOrders: any[] = [];
        let totalOrdersCount = 0;
        let failedGenerations = 0;
        let recentBooks: any[] = [];
        let recentOrders: any[] = [];

        if (supabase) {
          const { count: bCount } = await supabase.from('books').select('*', { count: 'exact', head: true });
          const { data: allPaid } = await supabase.from('orders').select('*').eq('payment_status', 'paid');
          const { count: oCount } = await supabase.from('orders').select('*', { count: 'exact', head: true });
          const { count: fCount } = await supabase.from('books').select('*', { count: 'exact', head: true }).eq('status', 'failed');
          
          const { data: recB } = await supabase.from('books').select('*').order('created_at', { ascending: false }).limit(5);
          const { data: recO } = await supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(5);

          booksCount = bCount || 0;
          paidOrders = allPaid || [];
          totalOrdersCount = oCount || 0;
          failedGenerations = fCount || 0;
          recentBooks = recB || [];
          recentOrders = recO || [];
        } else {
          booksCount = localBooks.length;
          paidOrders = localOrders.filter(o => o.payment_status === "paid");
          totalOrdersCount = localOrders.length;
          failedGenerations = localBooks.filter(b => b.status === "failed").length;
          recentBooks = localBooks.slice(-5).reverse();
          recentOrders = localOrders.slice(-5).reverse();
        }

        const revenue = paidOrders.reduce((sum, o) => sum + (o.amount_cents / 100), 0);

        return jsonResponse({
          totalBooks: booksCount,
          totalOrders: totalOrdersCount,
          revenue,
          failedGenerations,
          recentBooks,
          recentOrders
        });
      }

      if (action === 'books') {
        if (supabase) {
          const { data } = await supabase.from('books').select('*').order('created_at', { ascending: false });
          return jsonResponse(data || []);
        } else {
          return jsonResponse(localBooks);
        }
      }

      if (action === 'orders') {
        if (supabase) {
          const { data } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
          return jsonResponse(data || []);
        } else {
          return jsonResponse(localOrders);
        }
      }

      if (action === 'customers') {
        let custs: any[] = [];
        let bks: any[] = [];
        let ords: any[] = [];

        if (supabase) {
          const { data: cData } = await supabase.from('customers').select('*');
          const { data: bData } = await supabase.from('books').select('*');
          const { data: oData } = await supabase.from('orders').select('*').eq('payment_status', 'paid');
          custs = cData || [];
          bks = bData || [];
          ords = oData || [];
        } else {
          custs = localCustomers;
          bks = localBooks;
          ords = localOrders.filter(o => o.payment_status === "paid");
        }

        const enrichedCustomers = custs.map(c => {
          const customerBooks = bks.filter(b => b.customer_email?.toLowerCase() === c.email?.toLowerCase());
          const customerOrders = ords.filter(o => o.customer_email?.toLowerCase() === c.email?.toLowerCase());
          return {
            ...c,
            booksCount: customerBooks.length,
            ordersCount: customerOrders.length,
            totalSpent: customerOrders.reduce((sum, o) => sum + (o.amount_cents / 100), 0)
          };
        });

        return jsonResponse(enrichedCustomers);
      }

      if (action === 'generations') {
        if (supabase) {
          const { data } = await supabase.from('generation_jobs').select('*').order('created_at', { ascending: false });
          return jsonResponse(data || []);
        } else {
          return jsonResponse(localGenerationJobs);
        }
      }

      if (action === 'prompts') {
        if (supabase) {
          const { data } = await supabase.from('prompt_templates').select('*').order('name', { ascending: true });
          return jsonResponse(data || []);
        } else {
          return jsonResponse(localPromptTemplates);
        }
      }

      if (action === 'settings') {
        return jsonResponse(pricingSettings);
      }

      if (action === 'themes') {
        if (supabase) {
          const { data } = await supabase.from('book_themes').select('*').order('sort_order', { ascending: true });
          return jsonResponse(data || []);
        } else {
          return jsonResponse(seedThemes);
        }
      }

      if (action === 'storylines') {
        if (supabase) {
          const { data } = await supabase.from('storylines').select('*').order('sort_order', { ascending: true });
          return jsonResponse(data || []);
        } else {
          return jsonResponse(seedStorylines);
        }
      }

      if (action === 'styles') {
        if (supabase) {
          const { data } = await supabase.from('illustration_styles').select('*').order('sort_order', { ascending: true });
          return jsonResponse(data || []);
        } else {
          return jsonResponse(seedStyles);
        }
      }

      if (action === 'ai_providers') {
        if (supabase) {
          const { data } = await supabase.from('ai_providers').select('*').order('name', { ascending: true });
          return jsonResponse(data || []);
        } else {
          return jsonResponse(localAIProviders);
        }
      }

      if (action === 'ai_modes') {
        if (supabase) {
          const { data } = await supabase
            .from('ai_modes')
            .select(`
              *,
              story_provider:story_provider_id(*),
              image_provider:image_provider_id(*),
              vision_provider:vision_provider_id(*)
            `)
            .order('name', { ascending: true });
          return jsonResponse(data || []);
        } else {
          const enrichedModes = localAIModes.map(mode => {
            return {
              ...mode,
              story_provider: localAIProviders.find(p => p.id === mode.story_provider_id),
              image_provider: localAIProviders.find(p => p.id === mode.image_provider_id),
              vision_provider: localAIProviders.find(p => p.id === mode.vision_provider_id),
            };
          });
          return jsonResponse(enrichedModes);
        }
      }
    }

    // ------------------------------------------------------------------------
    // POST / PUT ACTIONS
    // ------------------------------------------------------------------------
    if (event.httpMethod === 'POST' || event.httpMethod === 'PUT' || event.httpMethod === 'PATCH') {
      
      if (action === 'prompts') {
        const { id: promptId, content, name } = body;
        if (!promptId) return errorResponse("Missing template id", 400);

        if (supabase) {
          const { data: existing } = await supabase.from('prompt_templates').select('version').eq('id', promptId).single();
          const newVersion = (existing?.version || 1) + 1;

          const { data, error } = await supabase
            .from('prompt_templates')
            .update({
              content,
              name,
              version: newVersion,
              updated_at: new Date().toISOString()
            })
            .eq('id', promptId)
            .select()
            .single();

          if (error) return errorResponse(error.message, 500);
          return jsonResponse({ success: true, template: data });
        } else {
          const template = localPromptTemplates.find(p => p.id === promptId);
          if (!template) return errorResponse("Prompt template not found", 404);

          template.content = content;
          if (name) template.name = name;
          template.version += 1;
          template.updated_at = new Date().toISOString();

          return jsonResponse({ success: true, template });
        }
      }

      if (action === 'settings') {
        const { digitalPdfPrice, printReadyPdfPrice, premiumPackagePrice, defaultPageCount, supportedLanguages } = body;

        if (digitalPdfPrice !== undefined) pricingSettings.digitalPdfPrice = parseFloat(digitalPdfPrice);
        if (printReadyPdfPrice !== undefined) pricingSettings.printReadyPdfPrice = parseFloat(printReadyPdfPrice);
        if (premiumPackagePrice !== undefined) pricingSettings.premiumPackagePrice = parseFloat(premiumPackagePrice);
        if (defaultPageCount !== undefined) pricingSettings.defaultPageCount = parseInt(defaultPageCount, 10);
        if (supportedLanguages !== undefined) pricingSettings.supportedLanguages = supportedLanguages;

        return jsonResponse({ success: true, settings: pricingSettings });
      }

      if (action === 'themes') {
        const themeId = id || body.id;
        const { name, slug, description, icon, is_active, sort_order, hero_image_url } = body;

        if (event.httpMethod === 'POST' && !themeId) {
          // CREATE
          if (!name || !slug) return errorResponse("Name and Slug are required", 400);

          if (supabase) {
            const { data, error } = await supabase.from('book_themes').insert({
              name,
              slug,
              description,
              icon,
              is_active: is_active === undefined ? true : !!is_active,
              sort_order: sort_order === undefined ? 0 : parseInt(sort_order, 10),
              hero_image_url: hero_image_url || ""
            }).select().single();

            if (error) return errorResponse(error.message, 500);
            return jsonResponse(data, 201);
          } else {
            const newTheme = {
              id: "t_" + Math.random().toString(36).substring(2, 12),
              name,
              slug,
              description: description || "",
              icon: icon || "📔",
              is_active: is_active === undefined ? true : !!is_active,
              sort_order: sort_order === undefined ? 0 : parseInt(sort_order, 10),
              hero_image_url: hero_image_url || "",
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            };
            seedThemes.push(newTheme);
            return jsonResponse(newTheme, 201);
          }
        } else {
          // UPDATE
          if (!themeId) return errorResponse("Missing theme ID", 400);

          if (supabase) {
            const { data, error } = await supabase.from('book_themes').update({
              name,
              slug,
              description,
              icon,
              is_active,
              sort_order: sort_order !== undefined ? parseInt(sort_order, 10) : undefined,
              hero_image_url,
              updated_at: new Date().toISOString()
            }).eq('id', themeId).select().single();

            if (error) return errorResponse(error.message, 500);
            return jsonResponse(data);
          } else {
            const theme = seedThemes.find(t => t.id === themeId);
            if (!theme) return errorResponse("Theme not found", 404);

            if (name !== undefined) theme.name = name;
            if (slug !== undefined) theme.slug = slug;
            if (description !== undefined) theme.description = description;
            if (icon !== undefined) theme.icon = icon;
            if (is_active !== undefined) theme.is_active = !!is_active;
            if (sort_order !== undefined) theme.sort_order = parseInt(sort_order, 10);
            if (hero_image_url !== undefined) theme.hero_image_url = hero_image_url;
            theme.updated_at = new Date().toISOString();

            return jsonResponse(theme);
          }
        }
      }

      if (action === 'storylines') {
        const storylineId = id || body.id;
        const { theme_id, title, slug, description, age_min, age_max, default_page_count, moral, is_active, sort_order } = body;

        if (event.httpMethod === 'POST' && !storylineId) {
          // CREATE
          if (!theme_id || !title || !slug) return errorResponse("Theme, Title and Slug are required", 400);

          if (supabase) {
            const { data, error } = await supabase.from('storylines').insert({
              theme_id,
              title,
              slug,
              description,
              age_min: age_min !== undefined ? parseInt(age_min, 10) : 4,
              age_max: age_max !== undefined ? parseInt(age_max, 10) : 8,
              default_page_count: default_page_count !== undefined ? parseInt(default_page_count, 10) : 8,
              moral: moral || "",
              is_active: is_active === undefined ? true : !!is_active,
              sort_order: sort_order === undefined ? 0 : parseInt(sort_order, 10)
            }).select().single();

            if (error) return errorResponse(error.message, 500);
            return jsonResponse(data, 201);
          } else {
            const newStoryline = {
              id: "sl_" + Math.random().toString(36).substring(2, 12),
              theme_id,
              title,
              slug,
              description: description || "",
              age_min: age_min !== undefined ? parseInt(age_min, 10) : 4,
              age_max: age_max !== undefined ? parseInt(age_max, 10) : 8,
              default_page_count: default_page_count !== undefined ? parseInt(default_page_count, 10) : 8,
              moral: moral || "",
              story_arc: {},
              is_active: is_active === undefined ? true : !!is_active,
              sort_order: sort_order === undefined ? 0 : parseInt(sort_order, 10),
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            };
            seedStorylines.push(newStoryline);
            return jsonResponse(newStoryline, 201);
          }
        } else {
          // UPDATE
          if (!storylineId) return errorResponse("Missing storyline ID", 400);

          if (supabase) {
            const { data, error } = await supabase.from('storylines').update({
              theme_id,
              title,
              slug,
              description,
              age_min: age_min !== undefined ? parseInt(age_min, 10) : undefined,
              age_max: age_max !== undefined ? parseInt(age_max, 10) : undefined,
              default_page_count: default_page_count !== undefined ? parseInt(default_page_count, 10) : undefined,
              moral,
              is_active,
              sort_order: sort_order !== undefined ? parseInt(sort_order, 10) : undefined,
              updated_at: new Date().toISOString()
            }).eq('id', storylineId).select().single();

            if (error) return errorResponse(error.message, 500);
            return jsonResponse(data);
          } else {
            const storyline = seedStorylines.find(s => s.id === storylineId);
            if (!storyline) return errorResponse("Storyline not found", 404);

            if (theme_id !== undefined) storyline.theme_id = theme_id;
            if (title !== undefined) storyline.title = title;
            if (slug !== undefined) storyline.slug = slug;
            if (description !== undefined) storyline.description = description;
            if (age_min !== undefined) storyline.age_min = parseInt(age_min, 10);
            if (age_max !== undefined) storyline.age_max = parseInt(age_max, 10);
            if (default_page_count !== undefined) storyline.default_page_count = parseInt(default_page_count, 10);
            if (moral !== undefined) storyline.moral = moral;
            if (is_active !== undefined) storyline.is_active = !!is_active;
            if (sort_order !== undefined) storyline.sort_order = parseInt(sort_order, 10);
            storyline.updated_at = new Date().toISOString();

            return jsonResponse(storyline);
          }
        }
      }

      if (action === 'styles') {
        const styleId = id || body.id;
        const { name, slug, description, preview_image_url, prompt_suffix, is_active, sort_order } = body;

        if (event.httpMethod === 'POST' && !styleId) {
          // CREATE
          if (!name || !slug) return errorResponse("Name and Slug are required", 400);

          if (supabase) {
            const { data, error } = await supabase.from('illustration_styles').insert({
              name,
              slug,
              description,
              preview_image_url,
              prompt_suffix,
              is_active: is_active === undefined ? true : !!is_active,
              sort_order: sort_order === undefined ? 0 : parseInt(sort_order, 10)
            }).select().single();

            if (error) return errorResponse(error.message, 500);
            return jsonResponse(data, 201);
          } else {
            const newStyle = {
              id: "st_" + Math.random().toString(36).substring(2, 12),
              name,
              slug,
              description: description || "",
              preview_image_url: preview_image_url || "",
              prompt_suffix: prompt_suffix || "",
              is_active: is_active === undefined ? true : !!is_active,
              sort_order: sort_order === undefined ? 0 : parseInt(sort_order, 10),
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            };
            seedStyles.push(newStyle);
            return jsonResponse(newStyle, 201);
          }
        } else {
          // UPDATE
          if (!styleId) return errorResponse("Missing style ID", 400);

          if (supabase) {
            const { data, error } = await supabase.from('illustration_styles').update({
              name,
              slug,
              description,
              preview_image_url,
              prompt_suffix,
              is_active,
              sort_order: sort_order !== undefined ? parseInt(sort_order, 10) : undefined,
              updated_at: new Date().toISOString()
            }).eq('id', styleId).select().single();

            if (error) return errorResponse(error.message, 500);
            return jsonResponse(data);
          } else {
            const style = seedStyles.find(st => st.id === styleId);
            if (!style) return errorResponse("Style not found", 404);

            if (name !== undefined) style.name = name;
            if (slug !== undefined) style.slug = slug;
            if (description !== undefined) style.description = description;
            if (preview_image_url !== undefined) style.preview_image_url = preview_image_url;
            if (prompt_suffix !== undefined) style.prompt_suffix = prompt_suffix;
            if (is_active !== undefined) style.is_active = !!is_active;
            if (sort_order !== undefined) style.sort_order = parseInt(sort_order, 10);
            style.updated_at = new Date().toISOString();

            return jsonResponse(style);
          }
        }
      }

      if (action === 'ai_providers') {
        const providerId = id || body.id;
        if (!providerId) return errorResponse("Missing provider ID", 400);
        const { is_active, api_key_env_name } = body;

        if (supabase) {
          const { data, error } = await supabase.from('ai_providers').update({
            is_active: is_active !== undefined ? !!is_active : undefined,
            api_key_env_name: api_key_env_name !== undefined ? api_key_env_name : undefined,
            updated_at: new Date().toISOString()
          }).eq('id', providerId).select().single();

          if (error) return errorResponse(error.message, 500);
          return jsonResponse(data);
        } else {
          const provider = localAIProviders.find(p => p.id === providerId);
          if (!provider) return errorResponse("Provider not found", 404);

          if (is_active !== undefined) provider.is_active = !!is_active;
          if (api_key_env_name !== undefined) provider.api_key_env_name = api_key_env_name;
          provider.updated_at = new Date().toISOString();

          return jsonResponse(provider);
        }
      }

      if (action === 'ai_modes') {
        const modeId = id || body.id;
        const { 
          name, 
          slug, 
          description, 
          story_provider_id, 
          image_provider_id, 
          vision_provider_id, 
          story_model, 
          image_model, 
          vision_model, 
          is_active, 
          is_default 
        } = body;

        if (event.httpMethod === 'POST' && !modeId) {
          // CREATE
          if (!name || !slug) return errorResponse("Name and Slug are required", 400);
          const newId = "m_" + Math.random().toString(36).substring(2, 12);

          if (supabase) {
            if (is_default) {
              await supabase.from('ai_modes').update({ is_default: false });
            }

            const { data, error } = await supabase.from('ai_modes').insert({
              name,
              slug,
              description,
              story_provider_id: story_provider_id || null,
              image_provider_id: image_provider_id || null,
              vision_provider_id: vision_provider_id || null,
              story_model,
              image_model,
              vision_model,
              is_active: is_active === undefined ? true : !!is_active,
              is_default: !!is_default
            }).select().single();

            if (error) return errorResponse(error.message, 500);
            return jsonResponse(data, 201);
          } else {
            if (is_default) {
              localAIModes.forEach(m => m.is_default = false);
            }
            const newMode = {
              id: newId,
              name,
              slug,
              description: description || "",
              story_provider_id: story_provider_id || "",
              image_provider_id: image_provider_id || "",
              vision_provider_id: vision_provider_id || "",
              story_model: story_model || "",
              image_model: image_model || "",
              vision_model: vision_model || "",
              is_active: is_active === undefined ? true : !!is_active,
              is_default: !!is_default,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            };
            localAIModes.push(newMode);
            return jsonResponse(newMode, 201);
          }
        } else {
          // UPDATE
          if (!modeId) return errorResponse("Missing mode ID", 400);

          if (supabase) {
            if (is_default) {
              await supabase.from('ai_modes').update({ is_default: false }).neq('id', modeId);
            }

            const { data, error } = await supabase.from('ai_modes').update({
              name,
              slug,
              description,
              story_provider_id: story_provider_id !== undefined ? story_provider_id : undefined,
              image_provider_id: image_provider_id !== undefined ? image_provider_id : undefined,
              vision_provider_id: vision_provider_id !== undefined ? vision_provider_id : undefined,
              story_model,
              image_model,
              vision_model,
              is_active: is_active !== undefined ? !!is_active : undefined,
              is_default: is_default !== undefined ? !!is_default : undefined,
              updated_at: new Date().toISOString()
            }).eq('id', modeId).select().single();

            if (error) return errorResponse(error.message, 500);
            return jsonResponse(data);
          } else {
            const mode = localAIModes.find(m => m.id === modeId);
            if (!mode) return errorResponse("AI Mode not found", 404);

            if (is_default) {
              localAIModes.forEach(m => {
                if (m.id !== modeId) m.is_default = false;
              });
            }

            if (name !== undefined) mode.name = name;
            if (slug !== undefined) mode.slug = slug;
            if (description !== undefined) mode.description = description;
            if (story_provider_id !== undefined) mode.story_provider_id = story_provider_id;
            if (image_provider_id !== undefined) mode.image_provider_id = image_provider_id;
            if (vision_provider_id !== undefined) mode.vision_provider_id = vision_provider_id;
            if (story_model !== undefined) mode.story_model = story_model;
            if (image_model !== undefined) mode.image_model = image_model;
            if (vision_model !== undefined) mode.vision_model = vision_model;
            if (is_active !== undefined) mode.is_active = !!is_active;
            if (is_default !== undefined) mode.is_default = !!is_default;
            mode.updated_at = new Date().toISOString();

            return jsonResponse(mode);
          }
        }
      }
    }

    return errorResponse("Invalid action parameter", 400);
  } catch (err: any) {
    console.error("Admin handler error:", err);
    return errorResponse(err.message || "Internal Server Error", 500);
  }
};
