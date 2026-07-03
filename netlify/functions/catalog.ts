import { Handler } from '@netlify/functions';
import { supabase, seedThemes, seedStorylines, seedStyles, jsonResponse, errorResponse, corsHeaders } from './utils';

export const handler: Handler = async (event, context) => {
  // Handle preflight OPTIONS request for CORS
  if (event.httpMethod === "OPTIONS") {
    return {
      statusCode: 200,
      headers: corsHeaders,
      body: ""
    };
  }

  const { action, themeId } = event.queryStringParameters || {};

  try {
    if (action === 'themes') {
      if (supabase) {
        const { data, error } = await supabase
          .from('book_themes')
          .select('*')
          .eq('is_active', true)
          .order('sort_order', { ascending: true });
        
        if (error) return errorResponse(error.message, 500);
        return jsonResponse(data);
      } else {
        return jsonResponse(seedThemes);
      }
    }

    if (action === 'storylines') {
      if (supabase) {
        let query = supabase.from('storylines').select('*').eq('is_active', true);
        if (themeId) {
          query = query.eq('theme_id', themeId);
        }
        const { data, error } = await query.order('sort_order', { ascending: true });
        
        if (error) return errorResponse(error.message, 500);
        return jsonResponse(data);
      } else {
        let filtered = seedStorylines.filter(s => s.is_active);
        if (themeId) {
          filtered = filtered.filter(s => s.theme_id === themeId);
        }
        filtered.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
        return jsonResponse(filtered);
      }
    }

    if (action === 'styles') {
      if (supabase) {
        const { data, error } = await supabase
          .from('illustration_styles')
          .select('*')
          .eq('is_active', true)
          .order('sort_order', { ascending: true });
        
        if (error) return errorResponse(error.message, 500);
        return jsonResponse(data);
      } else {
        return jsonResponse(seedStyles);
      }
    }

    return errorResponse("Invalid action parameter", 400);
  } catch (err: any) {
    console.error("Catalog handler error:", err);
    return errorResponse(err.message || "Internal Server Error", 500);
  }
};
