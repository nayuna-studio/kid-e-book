import { createClient } from "@supabase/supabase-js";
import { GoogleGenAI } from "@google/genai";
import { Book, BookPage, ChildDetails, BookTheme, Storyline, IllustrationStyle, GenerationJob, AIProvider, AIMode } from "../../src/types";

// ============================================================================
// CLIENT SETUP
// ============================================================================
export const supabaseUrl = process.env.VITE_SUPABASE_URL || "";
export const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

export let supabase: any = null;
if (supabaseUrl && supabaseKey && !supabaseUrl.includes("your-supabase-project") && !supabaseKey.includes("your-service-role-key")) {
  try {
    supabase = createClient(supabaseUrl, supabaseKey);
  } catch (err) {
    console.error("Failed to init Supabase client in Netlify:", err);
  }
}

export const geminiApiKey = process.env.GEMINI_API_KEY || "";
export let ai: GoogleGenAI | null = null;
if (geminiApiKey && geminiApiKey !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build-netlify',
        }
      }
    });
  } catch (err) {
    console.error("Failed to init Gemini API in Netlify:", err);
  }
}

// ============================================================================
// CORS & HTTP HELPER RESPONSES
// ============================================================================
export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  "Content-Type": "application/json"
};

export function jsonResponse(data: any, statusCode = 200) {
  return {
    statusCode,
    headers: corsHeaders,
    body: JSON.stringify(data)
  };
}

export function errorResponse(message: string, statusCode = 500) {
  return jsonResponse({ error: message }, statusCode);
}

// ============================================================================
// ADMIN VERIFICATION
// ============================================================================
export async function verifyAdmin(headers: any): Promise<boolean> {
  const authHeader = headers.authorization || headers.Authorization;
  if (!authHeader) return false;
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) return false;
  const token = match[1];

  if (!supabase) {
    console.warn("Supabase client not initialized.");
    return false;
  }

  try {
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) {
      console.error("Supabase user verification failed:", error);
      return false;
    }

    const { data: adminUser, error: adminError } = await supabase
      .from('admin_users')
      .select('is_active')
      .eq('user_id', user.id)
      .single();

    if (adminError || !adminUser) {
      console.warn(`User ${user.email || user.id} is not registered in admin_users.`);
      return false;
    }

    return adminUser.is_active === true;
  } catch (err) {
    console.error("Error in verifyAdmin:", err);
    return false;
  }
}

// ============================================================================
// SEED SEEDS FOR FALLBACK IN-MEMORY MODE
// ============================================================================
export const seedThemes: BookTheme[] = [
  { id: 'a1111111-1111-1111-1111-111111111111', name: 'Adventure', slug: 'adventure', description: 'Embark on a thrilling journey of discovery and exploration', icon: '🎒', is_active: true, sort_order: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'a1111111-1111-1111-1111-222222222222', name: 'Bedtime', slug: 'bedtime', description: 'Gentle, calming tales to ease into wonderful sweet dreams', icon: '🌙', is_active: true, sort_order: 2, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'a1111111-1111-1111-1111-333333333333', name: 'Animals', slug: 'animals', description: 'Fun adventures alongside cute and wise animal companions', icon: '🐾', is_active: true, sort_order: 3, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'a1111111-1111-1111-1111-444444444444', name: 'Space', slug: 'space', description: 'Blast off beyond the stars on an astronomical voyage', icon: '🚀', is_active: true, sort_order: 4, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'a1111111-1111-1111-1111-555555555555', name: 'Dinosaurs', slug: 'dinosaurs', description: 'Travel back in time to the prehistoric world of gentle giants', icon: '🦕', is_active: true, sort_order: 5, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'a1111111-1111-1111-1111-666666666666', name: 'Ocean', slug: 'ocean', description: 'Dive deep under the sea to meet spectacular marine friends', icon: '🐙', is_active: true, sort_order: 6, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'a1111111-1111-1111-1111-777777777777', name: 'Jungle', slug: 'jungle', description: 'Explore the lush wild forest full of hidden secrets', icon: '🌴', is_active: true, sort_order: 7, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'a1111111-1111-1111-1111-888888888888', name: 'Friendship', slug: 'friendship', description: 'Warm stories about sharing, caring, and loving your peers', icon: '🤝', is_active: true, sort_order: 8, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'a1111111-1111-1111-1111-999999999999', name: 'Learning', slug: 'learning', description: 'Whimsical lessons on numbers, letters, shapes and growth', icon: '🧠', is_active: true, sort_order: 9, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
];

export const seedStorylines: Storyline[] = [
  // Adventure
  { id: 'l1111111-1111-1111-1111-000000000001', theme_id: 'a1111111-1111-1111-1111-111111111111', title: 'The Lost Key of El Dorado', slug: 'lost-key', description: 'A golden key is found in the backyard, opening a secret doorway to a magical golden city.', age_min: 4, age_max: 8, default_page_count: 8, moral: 'True treasures are the friends we make along the way', story_arc: {}, is_active: true, sort_order: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'l1111111-1111-1111-1111-000000000002', theme_id: 'a1111111-1111-1111-1111-111111111111', title: 'The Secret of the Whispering Wind', slug: 'whispering-wind', description: 'A gentle wind whispers a riddle that guides our brave hero across a mountain of wishes.', age_min: 5, age_max: 9, default_page_count: 8, moral: 'Listening carefully helps solve the biggest problems', story_arc: {}, is_active: true, sort_order: 2, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'l1111111-1111-1111-1111-000000000003', theme_id: 'a1111111-1111-1111-1111-111111111111', title: 'The Map of Captain Kids', slug: 'captain-kids-map', description: 'Finding an old dusty map signed by Captain Kids leading to a treasure chest of kindness.', age_min: 4, age_max: 7, default_page_count: 8, moral: 'Sharing is the ultimate pirate victory', story_arc: {}, is_active: true, sort_order: 3, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },

  // Bedtime
  { id: 'l1111111-1111-1111-1111-000000000004', theme_id: 'a1111111-1111-1111-1111-222222222222', title: 'The Sleepy Little Star', slug: 'sleepy-star', description: 'A baby star in the night sky is too tired to shine and needs a cosmic lullaby to rest.', age_min: 2, age_max: 5, default_page_count: 8, moral: 'Resting gives you the strength to shine bright tomorrow', story_arc: {}, is_active: true, sort_order: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'l1111111-1111-1111-1111-000000000005', theme_id: 'a1111111-1111-1111-1111-222222222222', title: 'The Pillow Castle Kingdom', slug: 'pillow-castle', description: 'A cozy fort made of blankets and pillows transforms into a peaceful dreamland castle.', age_min: 3, age_max: 6, default_page_count: 8, moral: 'Your imagination is the safest place to explore', story_arc: {}, is_active: true, sort_order: 2, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'l1111111-1111-1111-1111-000000000006', theme_id: 'a1111111-1111-1111-1111-222222222222', title: 'The Night the Moon Whispered', slug: 'moon-whisper', description: 'The wise moon tells a calming story to all the sleeping forest creatures.', age_min: 2, age_max: 6, default_page_count: 8, moral: 'The night is a warm blanket protecting your dreams', story_arc: {}, is_active: true, sort_order: 3, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },

  // Animals
  { id: 'l1111111-1111-1111-1111-000000000007', theme_id: 'a1111111-1111-1111-1111-333333333333', title: 'The Squirrel\'s Big Nut Hunt', slug: 'squirrel-hunt', description: 'Barnaby the squirrel loses his golden acorn and enlists help from friendly woodland critters.', age_min: 3, age_max: 7, default_page_count: 8, moral: 'Working together makes hard work feel like play', story_arc: {}, is_active: true, sort_order: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'l1111111-1111-1111-1111-000000000008', theme_id: 'a1111111-1111-1111-1111-333333333333', title: 'The Puppy Who Wanted to Fly', slug: 'flying-puppy', description: 'A little puppy with big dreams tries to soar with butterflies and learns his own special talents.', age_min: 4, age_max: 8, default_page_count: 8, moral: 'Embrace who you are, for you have unique gifts', story_arc: {}, is_active: true, sort_order: 2, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'l1111111-1111-1111-1111-000000000009', theme_id: 'a1111111-1111-1111-1111-333333333333', title: 'The Clever Owl\'s Great Riddle', slug: 'owl-riddle', description: 'Professor Hoot poses a riddle to the young forest animals, showing that curiosity is key.', age_min: 4, age_max: 8, default_page_count: 8, moral: 'Seeking knowledge and asking questions leads to wisdom', story_arc: {}, is_active: true, sort_order: 3, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
];

export const seedStyles: IllustrationStyle[] = [
  { id: 'c1111111-1111-1111-1111-111111111111', name: 'Watercolor Storybook', slug: 'watercolor', description: 'Soft colors, whimsical hand-drawn pencil details, and warm textures', preview_image_url: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?q=80&w=300&auto=format&fit=crop', prompt_suffix: 'watercolor children storybook style, soft dreamy wash, hand-drawn colored pencil textures, bright warm magical lighting, detailed background, child-friendly, safe, masterwork', is_active: true, sort_order: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'c1111111-1111-1111-1111-222222222222', name: 'Soft Pastel', slug: 'soft-pastel', description: 'Velvety textures, smooth transitions, and a cozy vintage storybook aesthetic', preview_image_url: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?q=80&w=300&auto=format&fit=crop', prompt_suffix: 'soft chalk pastel children illustration style, textured smudges, rich gentle colors, cozy warm atmosphere, beautiful lighting, safe for children', is_active: true, sort_order: 2, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'c1111111-1111-1111-1111-333333333333', name: '3D Cartoon', slug: '3d-cartoon', description: 'Vibrant, polished 3D characters resembling modern CGI animation studios', preview_image_url: 'https://images.unsplash.com/photo-1620428268482-cf1851a36764?q=80&w=300&auto=format&fit=crop', prompt_suffix: 'cute 3d CGI cartoon style, clay render, smooth surfaces, big friendly eyes, polished 3D animated storybook style, high-fidelity modeling, vibrant playful colors, child safe', is_active: true, sort_order: 3, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'c1111111-1111-1111-1111-444444444444', name: 'Classic Painted Storybook', slug: 'classic-painted', description: 'Rich acrylic or oil brushstrokes with elegant details and depth', preview_image_url: 'https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=300&auto=format&fit=crop', prompt_suffix: 'classical oil painting children storybook illustration, rich physical texture, beautiful light and shadow, fairy tale depth, fine brushwork, warm golden hour, wholesome', is_active: true, sort_order: 4, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'c1111111-1111-1111-1111-555555555555', name: 'Paper Cutout', slug: 'paper-cutout', description: 'Layered textures, soft shadows, and a playful hand-crafted physical dimension', preview_image_url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=300&auto=format&fit=crop', prompt_suffix: 'layered papercraft cutout children storybook style, physically layered textured cardstock, drop shadows, hand-crafted paper art, whimsical dioramas, vibrant playful lighting', is_active: true, sort_order: 5, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
];

// In-memory fallback objects
export let localBooks: Book[] = [];
export let localBookPages: BookPage[] = [];
export let localGenerationJobs: any[] = [];
export let localCustomers: any[] = [];
export let localCreationSteps: any[] = [];

export const seedAIProviders: AIProvider[] = [
  { id: '11111111-1111-1111-1111-111111111111', name: 'Gemini', slug: 'gemini', provider_type: 'gemini', is_active: true, supports_story: true, supports_images: true, supports_vision: true, default_story_model: 'gemini-3.5-flash', default_image_model: 'gemini-3.1-flash-lite-image', default_vision_model: 'gemini-3.5-flash', api_key_env_name: 'GEMINI_API_KEY', settings: {}, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: '22222222-2222-2222-2222-222222222222', name: 'OpenAI', slug: 'openai', provider_type: 'openai', is_active: false, supports_story: true, supports_images: true, supports_vision: true, default_story_model: 'gpt-4o-mini', default_image_model: 'dall-e-3', default_vision_model: 'gpt-4o', api_key_env_name: 'OPENAI_API_KEY', settings: {}, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: '33333333-3333-3333-3333-333333333333', name: 'Replicate', slug: 'replicate', provider_type: 'replicate', is_active: false, supports_story: false, supports_images: true, supports_vision: false, default_story_model: '', default_image_model: 'stability-ai/sdxl', default_vision_model: '', api_key_env_name: 'REPLICATE_API_TOKEN', settings: {}, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: '44444444-4444-4444-4444-444444444444', name: 'Stability', slug: 'stability', provider_type: 'stability', is_active: false, supports_story: false, supports_images: true, supports_vision: false, default_story_model: '', default_image_model: 'stable-diffusion-xl-1024-v1-0', default_vision_model: '', api_key_env_name: 'STABILITY_API_KEY', settings: {}, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: '55555555-5555-5555-5555-555555555555', name: 'Local Ollama', slug: 'ollama', provider_type: 'ollama', is_active: false, supports_story: true, supports_images: false, supports_vision: false, default_story_model: 'llama3', default_image_model: '', default_vision_model: '', api_key_env_name: '', settings: {}, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: '66666666-6666-6666-6666-666666666666', name: 'Local ComfyUI', slug: 'comfyui', provider_type: 'comfyui', is_active: false, supports_story: false, supports_images: true, supports_vision: false, default_story_model: '', default_image_model: 'custom-workflow', default_vision_model: '', api_key_env_name: '', settings: {}, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
];

export const seedAIModes: AIMode[] = [
  { id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', name: 'Gemini Full Mode', slug: 'gemini-full', description: 'All steps run with standard Gemini models (Gemini Flash & Gemini Flash Image).', story_provider_id: '11111111-1111-1111-1111-111111111111', image_provider_id: '11111111-1111-1111-1111-111111111111', vision_provider_id: '11111111-1111-1111-1111-111111111111', story_model: 'gemini-3.5-flash', image_model: 'gemini-3.1-flash-lite-image', vision_model: 'gemini-3.5-flash', is_active: true, is_default: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', name: 'Cheap Text + Image API Mode', slug: 'cheap-text-image', description: 'Cost-effective generation using Gemini Lite/Flash-Lite and Gemini Image model.', story_provider_id: '11111111-1111-1111-1111-111111111111', image_provider_id: '11111111-1111-1111-1111-111111111111', vision_provider_id: '11111111-1111-1111-1111-111111111111', story_model: 'gemini-3.1-flash-lite', image_model: 'gemini-3.1-flash-lite-image', vision_model: 'gemini-3.1-flash-lite', is_active: true, is_default: false, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'cccccccc-cccc-cccc-cccc-cccccccccccc', name: 'Local Text + Cloud Images', slug: 'local-text-cloud-images', description: 'Use local Ollama for the storyline and cloud services (Gemini or Replicate) for illustration.', story_provider_id: '55555555-5555-5555-5555-555555555555', image_provider_id: '11111111-1111-1111-1111-111111111111', vision_provider_id: '11111111-1111-1111-1111-111111111111', story_model: 'llama3', image_model: 'gemini-3.1-flash-lite-image', vision_model: 'gemini-3.5-flash', is_active: true, is_default: false, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: 'dddddddd-dddd-dddd-dddd-dddddddddddd', name: 'Local Full Mode', slug: 'local-full', description: 'Completely local setup running Ollama for text and ComfyUI for image generation.', story_provider_id: '55555555-5555-5555-5555-555555555555', image_provider_id: '66666666-6666-6666-6666-666666666666', vision_provider_id: '11111111-1111-1111-1111-111111111111', story_model: 'llama3', image_model: 'custom-workflow', vision_model: 'gemini-3.5-flash', is_active: true, is_default: false, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
];

export let localAIProviders: AIProvider[] = [...seedAIProviders];
export let localAIModes: AIMode[] = [...seedAIModes];

// ============================================================================
// GEMINI API CALL HANDLERS
// ============================================================================
export async function generateStoryOutlineWithGemini(
  childName: string,
  childAge: number,
  childDetails: ChildDetails,
  storylineTitle: string,
  moral: string,
  themeName: string,
  styleName: string,
  pageCount: number
): Promise<any> {
  const prompt = `You are a professional children's book author. Write a personalized children's book outline for a child named ${childName}, age ${childAge}.
Their characteristics are:
- Pronouns: ${childDetails.pronouns}
- Hair: ${childDetails.hairColor}
- Skin Tone: ${childDetails.skinTone}
- Eye Color: ${childDetails.eyeColor}
- Favorite Color: ${childDetails.favoriteColor}
- Personality Traits: ${childDetails.traits.join(", ")}

Story Parameters:
- Theme Category: ${themeName}
- Specific Storyline Core Arc: ${storylineTitle}
- Main Moral/Lesson: ${moral}
- Page Count: ${pageCount} (Generate exactly ${pageCount} pages)
- Art Style: ${styleName}

You MUST return a JSON object exactly matching this schema:
{
  "title": "Title of the Book",
  "summary": "Short 2-sentence summary of the story",
  "characterBible": {
    "description": "2-sentence character description emphasizing consistent physical appearance and apparel matching their favorite color.",
    "appearance": "Key list of visual tags (e.g. brown curly hair, green eyes, wearing a ${childDetails.favoriteColor} jacket)",
    "traits": ["trait1", "trait2"]
  },
  "pages": [
    {
      "pageNumber": 1,
      "text": "The readable story text for page 1 (approx 25-45 words suitable for reading level)",
      "illustrationPrompt": "A highly detailed illustration prompt for this page in the style of ${styleName}. Always mention the child's specific physical features (curly brown hair, green eyes) and clothes in their favorite color ${childDetails.favoriteColor} to maintain character consistency. Do not mention copyrighted characters, studios, or brands."
    }
  ]
}`;

  if (ai) {
    try {
      console.log(`[Netlify] Querying Gemini for book outline of ${childName}`);
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.9,
        }
      });

      const responseText = response.text || "";
      const cleanedJson = responseText.trim().replace(/^```json/, "").replace(/```$/, "").trim();
      return JSON.parse(cleanedJson);
    } catch (err) {
      console.error("[Netlify] Gemini Story Outline Generation failed, using local custom mock fallback:", err);
    }
  }

  // Fallback outline generator
  return getMockStoryOutline(childName, childAge, childDetails, storylineTitle, moral, themeName, styleName, pageCount);
}

export function getMockStoryOutline(
  childName: string,
  childAge: number,
  childDetails: ChildDetails,
  storylineTitle: string,
  moral: string,
  themeName: string,
  styleName: string,
  pageCount: number
): any {
  const pages = [];
  const favoriteColor = childDetails.favoriteColor || "Blue";
  const traitsList = childDetails.traits && childDetails.traits.length > 0 ? childDetails.traits : ["curious", "fun-loving"];
  
  for (let i = 1; i <= pageCount; i++) {
    let text = "";
    let illustrationPrompt = "";

    if (i === 1) {
      text = `Meet ${childName}, a vibrant ${childAge}-year-old child who loved the color ${favoriteColor}. With ${childDetails.hairColor.toLowerCase()} hair and bright ${childDetails.eyeColor.toLowerCase()} eyes, ${childName} was known by everyone in town for being incredibly ${traitsList[0].toLowerCase()}!`;
      illustrationPrompt = `${styleName} style children book illustration of ${childName}, a ${childAge}-year-old child with ${childDetails.hairColor.toLowerCase()} hair and ${childDetails.eyeColor.toLowerCase()} eyes, wearing a ${favoriteColor} shirt, sitting happily in a bedroom full of toys.`;
    } else if (i === pageCount) {
      text = `As the stars came out, ${childName} smiled, knowing that ${moral.toLowerCase()}. It had been the most magical adventure ever, and ${childName} fell fast asleep, dreaming of the next big journey!`;
      illustrationPrompt = `${styleName} style children book illustration of ${childName} fast asleep in bed wearing cozy ${favoriteColor} pajamas, with a magical starry night visible outside the window and a gentle teddy bear beside them.`;
    } else if (i === 2) {
      text = `One sunny afternoon, while exploring the setting of ${themeName}, ${childName} discovered a magical pathway. It sparkled with a soft ${favoriteColor} light. 'Wow!' ${childName} whispered, taking a brave step forward.`;
      illustrationPrompt = `${styleName} style children book illustration of ${childName} on a sparkling path glowing with bright ${favoriteColor} sparkles, surrounded by giant beautiful trees.`;
    } else {
      text = `Deep inside this ${themeName} adventure, ${childName} had to use some real ${traitsList[0].toLowerCase()} skills to find the way. Step-by-step, everything was bright, colorful, and completely magical.`;
      illustrationPrompt = `${styleName} style children book illustration of ${childName} walking through a gorgeous wonderland of ${themeName}, eyes wide with magic and wonder, wearing a beautiful ${favoriteColor} jacket.`;
    }

    pages.push({
      pageNumber: i,
      text: text,
      illustrationPrompt: illustrationPrompt,
    });
  }

  return {
    title: `${childName} and ${storylineTitle}`,
    summary: `A delightful children's story about ${childName} exploring the wonders of ${themeName} and learning that ${moral.toLowerCase()}.`,
    characterBible: {
      description: `${childName} is a wonderful child with ${childDetails.hairColor.toLowerCase()} hair and ${childDetails.eyeColor.toLowerCase()} eyes, wearing bright ${favoriteColor} clothing.`,
      appearance: `${childDetails.hairColor} hair, ${childDetails.eyeColor} eyes, wearing ${favoriteColor} clothing`,
      traits: traitsList
    },
    pages: pages
  };
}

export async function generateImageWithGemini(imagePrompt: string, styleName: string): Promise<string> {
  if (ai) {
    try {
      console.log(`[Netlify] Generating image for: "${imagePrompt.substring(0, 60)}..."`);
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite-image',
        contents: {
          parts: [{ text: `${imagePrompt}. Beautiful kids storybook, safe content, clean, artistic, ${styleName} theme.` }],
        },
        config: {
          imageConfig: {
            aspectRatio: "4:3",
          }
        }
      });

      if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            const base64Data = part.inlineData.data;
            return `data:image/png;base64,${base64Data}`;
          }
        }
      }
    } catch (err) {
      console.error("[Netlify] Gemini Image generation failed, using high-quality Unsplash placeholder.", err);
    }
  }

  // Beautiful Unsplash themed illustrations fallback
  const themedImages = [
    "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=600&auto=format&fit=crop", 
    "https://images.unsplash.com/photo-1500627869374-13cd993b1115?q=80&w=600&auto=format&fit=crop", 
    "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=600&auto=format&fit=crop", 
    "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=600&auto=format&fit=crop", 
    "https://images.unsplash.com/photo-1433162653888-a571db5cccc6?q=80&w=600&auto=format&fit=crop", 
    "https://images.unsplash.com/photo-1472214222541-d510753a49f8?q=80&w=600&auto=format&fit=crop"
  ];
  return themedImages[Math.floor(Math.random() * themedImages.length)];
}

export async function getActiveAIMode(): Promise<AIMode> {
  if (supabase) {
    const { data: modes, error } = await supabase
      .from('ai_modes')
      .select(`
        *,
        story_provider:story_provider_id(*),
        image_provider:image_provider_id(*),
        vision_provider:vision_provider_id(*)
      `)
      .eq('is_default', true)
      .limit(1);

    if (!error && modes && modes.length > 0) {
      return modes[0] as AIMode;
    }

    // fallback to first active mode if no default is explicitly marked
    const { data: firstActive } = await supabase
      .from('ai_modes')
      .select(`
        *,
        story_provider:story_provider_id(*),
        image_provider:image_provider_id(*),
        vision_provider:vision_provider_id(*)
      `)
      .eq('is_active', true)
      .limit(1);

    if (firstActive && firstActive.length > 0) {
      return firstActive[0] as AIMode;
    }
  }

  // fallback to localAIModes default
  const defaultMode = localAIModes.find(m => m.is_default && m.is_active) || localAIModes.find(m => m.is_active) || localAIModes[0];
  return {
    ...defaultMode,
    story_provider: localAIProviders.find(p => p.id === defaultMode.story_provider_id),
    image_provider: localAIProviders.find(p => p.id === defaultMode.image_provider_id),
    vision_provider: localAIProviders.find(p => p.id === defaultMode.vision_provider_id),
  };
}
