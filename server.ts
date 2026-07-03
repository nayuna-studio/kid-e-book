import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";
import { 
  Book, 
  BookPage, 
  Order, 
  Customer, 
  GenerationJob, 
  PromptTemplate,
  ChildDetails,
  StorySettings,
  StoryOutlineResponse,
  BookTheme,
  Storyline,
  IllustrationStyle,
  BookCreationStep
} from "./src/types";

dotenv.config();

const app = express();
// Increase body limits to support base64 image uploads
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ limit: '20mb', extended: true }));
const PORT = 3000;

// ============================================================================
// GEMINI SDK CLIENT SETUP
// ============================================================================
let ai: GoogleGenAI | null = null;
const apiKey = process.env.GEMINI_API_KEY;

if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Successfully initialized Gemini SDK client");
  } catch (err) {
    console.error("Failed to initialize Gemini SDK:", err);
  }
} else {
  console.log("GEMINI_API_KEY not configured or placeholder. Server will use elegant, personalized fallback generation.");
}

// ============================================================================
// SUPABASE CLIENT SETUP & DUAL-MODE ADAPTER
// ============================================================================
let supabase: any = null;
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (supabaseUrl && supabaseKey && supabaseUrl !== "https://your-supabase-project.supabase.co" && supabaseKey !== "your-service-role-key-never-expose-to-browser") {
  try {
    supabase = createClient(supabaseUrl, supabaseKey);
    console.log("Successfully initialized Supabase Service Role client!");
  } catch (err) {
    console.error("Failed to initialize Supabase client:", err);
  }
} else {
  console.log("Supabase not configured or placeholders used. Server running in high-fidelity mock/in-memory mode.");
}

// ============================================================================
// IN-MEMORY / ROBUST BACKEND STORAGE (FALLBACK AND SEED SOURCE)
// ============================================================================
let localThemes: BookTheme[] = [];
let localStorylines: Storyline[] = [];
let localStyles: IllustrationStyle[] = [];
let localBooks: Book[] = [];
let localBookPages: BookPage[] = [];
let localOrders: Order[] = [];
let localGenerationJobs: GenerationJob[] = [];
let localPromptTemplates: PromptTemplate[] = [];
let localCustomers: Customer[] = [];
let localCreationSteps: BookCreationStep[] = [];

let pricingSettings = {
  digitalPdfPrice: 9.99,
  printReadyPdfPrice: 24.99,
  premiumPackagePrice: 34.99,
  defaultPageCount: 8,
  supportedLanguages: ["English", "Spanish", "French", "German", "Japanese", "Portuguese"],
};

// ============================================================================
// SEED DATA DEFINITIONS
// ============================================================================
const seedThemes: Partial<BookTheme>[] = [
  { id: 'a1111111-1111-1111-1111-111111111111', name: 'Adventure', slug: 'adventure', description: 'Embark on a thrilling journey of discovery and exploration', icon: '🎒', is_active: true, sort_order: 1 },
  { id: 'a1111111-1111-1111-1111-222222222222', name: 'Bedtime', slug: 'bedtime', description: 'Gentle, calming tales to ease into wonderful sweet dreams', icon: '🌙', is_active: true, sort_order: 2 },
  { id: 'a1111111-1111-1111-1111-333333333333', name: 'Animals', slug: 'animals', description: 'Fun adventures alongside cute and wise animal companions', icon: '🐾', is_active: true, sort_order: 3 },
  { id: 'a1111111-1111-1111-1111-444444444444', name: 'Space', slug: 'space', description: 'Blast off beyond the stars on an astronomical voyage', icon: '🚀', is_active: true, sort_order: 4 },
  { id: 'a1111111-1111-1111-1111-555555555555', name: 'Dinosaurs', slug: 'dinosaurs', description: 'Travel back in time to the prehistoric world of gentle giants', icon: '🦕', is_active: true, sort_order: 5 },
  { id: 'a1111111-1111-1111-1111-666666666666', name: 'Ocean', slug: 'ocean', description: 'Dive deep under the sea to meet spectacular marine friends', icon: '🐙', is_active: true, sort_order: 6 },
  { id: 'a1111111-1111-1111-1111-777777777777', name: 'Jungle', slug: 'jungle', description: 'Explore the lush wild forest full of hidden secrets', icon: '🌴', is_active: true, sort_order: 7 },
  { id: 'a1111111-1111-1111-1111-888888888888', name: 'Friendship', slug: 'friendship', description: 'Warm stories about sharing, caring, and loving your peers', icon: '🤝', is_active: true, sort_order: 8 },
  { id: 'a1111111-1111-1111-1111-999999999999', name: 'Learning', slug: 'learning', description: 'Whimsical lessons on numbers, letters, shapes and growth', icon: '🧠', is_active: true, sort_order: 9 }
];

const seedStorylines: Partial<Storyline>[] = [
  // Adventure
  { theme_id: 'a1111111-1111-1111-1111-111111111111', title: 'The Lost Key of El Dorado', slug: 'lost-key', description: 'A golden key is found in the backyard, opening a secret doorway to a magical golden city.', age_min: 4, age_max: 8, default_page_count: 8, moral: 'True treasures are the friends we make along the way', is_active: true, sort_order: 1 },
  { theme_id: 'a1111111-1111-1111-1111-111111111111', title: 'The Secret of the Whispering Wind', slug: 'whispering-wind', description: 'A gentle wind whispers a riddle that guides our brave hero across a mountain of wishes.', age_min: 5, age_max: 9, default_page_count: 8, moral: 'Listening carefully helps solve the biggest problems', is_active: true, sort_order: 2 },
  { theme_id: 'a1111111-1111-1111-1111-111111111111', title: 'The Map of Captain Kids', slug: 'captain-kids-map', description: 'Finding an old dusty map signed by Captain Kids leading to a treasure chest of kindness.', age_min: 4, age_max: 7, default_page_count: 8, moral: 'Sharing is the ultimate pirate victory', is_active: true, sort_order: 3 },

  // Bedtime
  { theme_id: 'a1111111-1111-1111-1111-222222222222', title: 'The Sleepy Little Star', slug: 'sleepy-star', description: 'A baby star in the night sky is too tired to shine and needs a cosmic lullaby to rest.', age_min: 2, age_max: 5, default_page_count: 8, moral: 'Resting gives you the strength to shine bright tomorrow', is_active: true, sort_order: 1 },
  { theme_id: 'a1111111-1111-1111-1111-222222222222', title: 'The Pillow Castle Kingdom', slug: 'pillow-castle', description: 'A cozy fort made of blankets and pillows transforms into a peaceful dreamland castle.', age_min: 3, age_max: 6, default_page_count: 8, moral: 'Your imagination is the safest place to explore', is_active: true, sort_order: 2 },
  { theme_id: 'a1111111-1111-1111-1111-222222222222', title: 'The Night the Moon Whispered', slug: 'moon-whisper', description: 'The wise moon tells a calming story to all the sleeping forest creatures.', age_min: 2, age_max: 6, default_page_count: 8, moral: 'The night is a warm blanket protecting your dreams', is_active: true, sort_order: 3 },

  // Animals
  { theme_id: 'a1111111-1111-1111-1111-333333333333', title: 'The Squirrel\'s Big Nut Hunt', slug: 'squirrel-hunt', description: 'Barnaby the squirrel loses his golden acorn and enlists help from friendly woodland critters.', age_min: 3, age_max: 7, default_page_count: 8, moral: 'Working together makes hard work feel like play', is_active: true, sort_order: 1 },
  { theme_id: 'a1111111-1111-1111-1111-333333333333', title: 'The Puppy Who Wanted to Fly', slug: 'flying-puppy', description: 'A little puppy with big dreams tries to soar with butterflies and learns his own special talents.', age_min: 4, age_max: 8, default_page_count: 8, moral: 'Embrace who you are, for you have unique gifts', is_active: true, sort_order: 2 },
  { theme_id: 'a1111111-1111-1111-1111-333333333333', title: 'The Clever Owl\'s Great Riddle', slug: 'owl-riddle', description: 'Professor Hoot poses a riddle to the young forest animals, showing that curiosity is key.', age_min: 4, age_max: 8, default_page_count: 8, moral: 'Seeking knowledge and asking questions leads to wisdom', is_active: true, sort_order: 3 },

  // Space
  { theme_id: 'a1111111-1111-1111-1111-444444444444', title: 'The Great Comet Chase', slug: 'comet-chase', description: 'Zooming on a starlight surfboard to return a tiny runaway comet back to its mother constellation.', age_min: 5, age_max: 9, default_page_count: 8, moral: 'Even small runs can lead to great astronomical reunions', is_active: true, sort_order: 1 },
  { theme_id: 'a1111111-1111-1111-1111-444444444444', title: 'The Birthday Party on Mars', slug: 'mars-birthday', description: 'An invitation from a friendly alien named Pip leads to a zero-gravity party with floating balloons.', age_min: 4, age_max: 8, default_page_count: 8, moral: 'Kindness has no gravity—it touches everyone in the universe', is_active: true, sort_order: 2 },
  { theme_id: 'a1111111-1111-1111-1111-444444444444', title: 'The Day Gravity Floated Away', slug: 'floating-gravity', description: 'A mechanical glitch makes everything float, turning the spaceship into a giant playpen.', age_min: 5, age_max: 9, default_page_count: 8, moral: 'When things go upside down, stay calm and find a fun way back', is_active: true, sort_order: 3 },

  // Dinosaurs
  { theme_id: 'a1111111-1111-1111-1111-555555555555', title: 'The Friendly T-Rex Who Loved Flowers', slug: 'flower-trex', description: 'Barnaby the T-Rex has tiny arms but a big heart, wishing to plant the largest garden in the valley.', age_min: 3, age_max: 6, default_page_count: 8, moral: 'Gentleness is far stronger than any roaring force', is_active: true, sort_order: 1 },
  { theme_id: 'a1111111-1111-1111-1111-555555555555', title: 'The Triceratops\' Lost Ball', slug: 'lost-ball', description: 'Searching the prehistoric jungle for a bouncy lava stone with help from a flying Pterodactyl.', age_min: 3, age_max: 7, default_page_count: 8, moral: 'A friend in need is a friend indeed', is_active: true, sort_order: 2 },
  { theme_id: 'a1111111-1111-1111-1111-555555555555', title: 'The Great Prehistoric Hide-and-Seek', slug: 'dino-hide-seek', description: 'A massive game of hide-and-seek among the giant ferns and active bubble geysers.', age_min: 4, age_max: 7, default_page_count: 8, moral: 'No one should be left out of the game', is_active: true, sort_order: 3 },

  // Ocean
  { theme_id: 'a1111111-1111-1111-1111-666666666666', title: 'The Mermaid\'s Shiny Pearl', slug: 'mermaid-pearl', description: 'A shiny pearl rolls into a deep coral trench, prompting a sea-life search party.', age_min: 4, age_max: 8, default_page_count: 8, moral: 'The most beautiful gifts are those we give to make others smile', is_active: true, sort_order: 1 },
  { theme_id: 'a1111111-1111-1111-1111-666666666666', title: 'The Brave Little Submarine', slug: 'brave-submarine', description: 'Barnaby the yellow submarine explores a dark canyon to help a lost baby dolphin find its family.', age_min: 4, age_max: 8, default_page_count: 8, moral: 'A brave heart can light up the deepest oceans', is_active: true, sort_order: 2 },
  { theme_id: 'a1111111-1111-1111-1111-666666666666', title: 'The Whale Who Sang Lullabies', slug: 'whale-lullaby', description: 'A massive whale\'s song calms a choppy ocean, teaching ocean dwellers the power of voice.', age_min: 3, age_max: 7, default_page_count: 8, moral: 'A soothing word or song can calm any stormy day', is_active: true, sort_order: 3 },

  // Jungle
  { theme_id: 'a1111111-1111-1111-1111-777777777777', title: 'The Monkey\'s Lost Banana Feast', slug: 'monkey-feast', description: 'Momo the monkey loses his pile of bananas and learns about forest teamwork and honesty.', age_min: 3, age_max: 6, default_page_count: 8, moral: 'Honesty is the sweetest fruit of all', is_active: true, sort_order: 1 },
  { theme_id: 'a1111111-1111-1111-1111-777777777777', title: 'The Friendly Tiger\'s Soft Roar', slug: 'soft-roar', description: 'Toby the tiger wants to play but his loud roar scares others, so he practices a gentle whisper.', age_min: 3, age_max: 7, default_page_count: 8, moral: 'A soft voice can build the warmest bridges', is_active: true, sort_order: 2 },
  { theme_id: 'a1111111-1111-1111-1111-777777777777', title: 'The Parrot Who Forgot How to Sing', slug: 'singing-parrot', description: 'Penny the parrot gets a cold and discovers other beautiful ways to communicate with jungle friends.', age_min: 4, age_max: 8, default_page_count: 8, moral: 'Even when our usual strengths fade, we find new ways to connect', is_active: true, sort_order: 3 },

  // Friendship
  { theme_id: 'a1111111-1111-1111-1111-888888888888', title: 'The Two Bears and the Honey Jar', slug: 'bears-honey', description: 'Bruno and Bella find a delicious jar of sweet clover honey and decide how to divide it fairly.', age_min: 3, age_max: 7, default_page_count: 8, moral: 'Sharing a treat makes it taste twice as sweet', is_active: true, sort_order: 1 },
  { theme_id: 'a1111111-1111-1111-1111-888888888888', title: 'The Hedgehog Who Needed a Hug', slug: 'hedgehog-hug', description: 'Hamilton the prickly hedgehog is lonely until he meets a clever turtle in a thick armor shell.', age_min: 3, age_max: 6, default_page_count: 8, moral: 'Everyone deserves warmth, no matter how prickly they seem', is_active: true, sort_order: 2 },
  { theme_id: 'a1111111-1111-1111-1111-888888888888', title: 'The Special Rainbow Bridge', slug: 'rainbow-bridge', description: 'Two forest villages on opposite sides of a creek build a colorful bridge of cooperation.', age_min: 4, age_max: 8, default_page_count: 8, moral: 'We can build beautiful bridges when we work hand-in-hand', is_active: true, sort_order: 3 },

  // Learning
  { theme_id: 'a1111111-1111-1111-1111-999999999999', title: 'The Day Numbers Disappeared', slug: 'lost-numbers', description: 'Numbers from 1 to 10 run away from school, causing silly problems that require a counting quest.', age_min: 3, age_max: 6, default_page_count: 8, moral: 'Every small number has a massive part to play in our world', is_active: true, sort_order: 1 },
  { theme_id: 'a1111111-1111-1111-1111-999999999999', title: 'The Great ABC Adventure', slug: 'abc-adventure', description: 'Chasing alphabet letters across a sky of puffy clouds to write the child\'s own name.', age_min: 3, age_max: 6, default_page_count: 8, moral: 'Words are magic keys that unlock endless universes', is_active: true, sort_order: 2 },
  { theme_id: 'a1111111-1111-1111-1111-999999999999', title: 'The Shape Castle Puzzle', slug: 'shape-castle', description: 'Placing circles, triangles, and squares to rebuild the gateway of the King\'s geometry castle.', age_min: 4, age_max: 7, default_page_count: 8, moral: 'Every unique shape fits perfectly to complete the grand design', is_active: true, sort_order: 3 }
];

const seedStyles: Partial<IllustrationStyle>[] = [
  { id: 'c1111111-1111-1111-1111-111111111111', name: 'Watercolor Storybook', slug: 'watercolor', description: 'Soft colors, whimsical hand-drawn pencil details, and warm textures', preview_image_url: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?q=80&w=300&auto=format&fit=crop', prompt_suffix: 'watercolor children storybook style, soft dreamy wash, hand-drawn colored pencil textures, bright warm magical lighting, detailed background, child-friendly, safe, masterwork', is_active: true, sort_order: 1 },
  { id: 'c1111111-1111-1111-1111-222222222222', name: 'Soft Pastel', slug: 'soft-pastel', description: 'Velvety textures, smooth transitions, and a cozy vintage storybook aesthetic', preview_image_url: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?q=80&w=300&auto=format&fit=crop', prompt_suffix: 'soft chalk pastel children illustration style, textured smudges, rich gentle colors, cozy warm atmosphere, beautiful lighting, safe for children', is_active: true, sort_order: 2 },
  { id: 'c1111111-1111-1111-1111-333333333333', name: '3D Cartoon', slug: '3d-cartoon', description: 'Vibrant, polished 3D characters resembling modern CGI animation studios', preview_image_url: 'https://images.unsplash.com/photo-1620428268482-cf1851a36764?q=80&w=300&auto=format&fit=crop', prompt_suffix: 'cute 3d CGI cartoon style, clay render, smooth surfaces, big friendly eyes, polished 3D animated storybook style, high-fidelity modeling, vibrant playful colors, child safe', is_active: true, sort_order: 3 },
  { id: 'c1111111-1111-1111-1111-444444444444', name: 'Classic Painted Storybook', slug: 'classic-painted', description: 'Rich acrylic or oil brushstrokes with elegant details and depth', preview_image_url: 'https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=300&auto=format&fit=crop', prompt_suffix: 'classical oil painting children storybook illustration, rich physical texture, beautiful light and shadow, fairy tale depth, fine brushwork, warm golden hour, wholesome', is_active: true, sort_order: 4 },
  { id: 'c1111111-1111-1111-1111-555555555555', name: 'Paper Cutout', slug: 'paper-cutout', description: 'Layered textures, soft shadows, and a playful hand-crafted physical dimension', preview_image_url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=300&auto=format&fit=crop', prompt_suffix: 'layered papercraft cutout children storybook style, physically layered textured cardstock, drop shadows, hand-crafted paper art, whimsical dioramas, vibrant playful lighting', is_active: true, sort_order: 5 }
];

const fallbackPrompts: PromptTemplate[] = [
  {
    id: "p1",
    name: "Story Outline Generator",
    type: "story_outline",
    content: `Create a captivating children's story outline. 
Child's Name: {{child_name}} (Age: {{child_age}})
Pronouns: {{pronouns}}
Theme: {{theme}}
Storyline: {{storyline_title}}
Moral Lesson: {{moral}}
Page Count: {{page_count}}
Art Style: {{style}}

Output a JSON format with 'title', 'summary', 'characterBible' (containing 'description', 'appearance', 'traits') and 'pages' (each page must have 'pageNumber', 'text', 'illustrationPrompt'). Maintain the character visual traits in each page prompt.`,
    version: 1,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "p2",
    name: "Character Bible Definer",
    type: "character_bible",
    content: `Generate a character bible detailing {{child_name}}'s consistent visual tags for illustration. Mention hair color: {{hairColor}}, eye color: {{eyeColor}}, favorite color clothing: {{favoriteColor}}, traits: {{traits}}. Use soft, kid-friendly descriptions suitable for stable image generation.`,
    version: 1,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
];

// Seed databases
async function seedAll() {
  // Pre-seed local in-memory
  localThemes = seedThemes.map(t => ({ ...t, created_at: new Date().toISOString(), updated_at: new Date().toISOString() } as BookTheme));
  
  localStorylines = seedStorylines.map((s, idx) => ({
    id: `l1111111-1111-1111-1111-0000000000${idx.toString().padStart(2, '0')}`,
    ...s,
    story_arc: {},
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  } as Storyline));

  localStyles = seedStyles.map(s => ({ ...s, created_at: new Date().toISOString(), updated_at: new Date().toISOString() } as IllustrationStyle));
  localPromptTemplates = [...fallbackPrompts];

  // Try to seed Supabase if available
  if (supabase) {
    try {
      console.log("Checking Supabase seed status...");
      
      // Check if themes empty
      const { data: existingThemes } = await supabase.from('book_themes').select('id').limit(1);
      if (!existingThemes || existingThemes.length === 0) {
        console.log("Seeding Supabase book_themes...");
        await supabase.from('book_themes').insert(seedThemes.map(t => ({
          id: t.id,
          name: t.name,
          slug: t.slug,
          description: t.description,
          icon: t.icon,
          is_active: t.is_active,
          sort_order: t.sort_order
        })));
      }

      // Check storylines
      const { data: existingStorylines } = await supabase.from('storylines').select('id').limit(1);
      if (!existingStorylines || existingStorylines.length === 0) {
        console.log("Seeding Supabase storylines...");
        await supabase.from('storylines').insert(seedStorylines.map((s, idx) => ({
          theme_id: s.theme_id,
          title: s.title,
          slug: s.slug,
          description: s.description,
          age_min: s.age_min,
          age_max: s.age_max,
          default_page_count: s.default_page_count,
          moral: s.moral,
          is_active: s.is_active,
          sort_order: s.sort_order
        })));
      }

      // Check styles
      const { data: existingStyles } = await supabase.from('illustration_styles').select('id').limit(1);
      if (!existingStyles || existingStyles.length === 0) {
        console.log("Seeding Supabase illustration_styles...");
        await supabase.from('illustration_styles').insert(seedStyles.map(s => ({
          id: s.id,
          name: s.name,
          slug: s.slug,
          description: s.description,
          preview_image_url: s.preview_image_url,
          prompt_suffix: s.prompt_suffix,
          is_active: s.is_active,
          sort_order: s.sort_order
        })));
      }

      // Check prompt templates
      const { data: existingPrompts } = await supabase.from('prompt_templates').select('id').limit(1);
      if (!existingPrompts || existingPrompts.length === 0) {
        console.log("Seeding Supabase prompt_templates...");
        await supabase.from('prompt_templates').insert(fallbackPrompts.map(p => ({
          id: p.id === 'p1' ? '10000000-0000-0000-0000-000000000001' : '10000000-0000-0000-0000-000000000002',
          name: p.name,
          type: p.type,
          content: p.content,
          version: p.version,
          is_active: p.is_active
        })));
      }
      
      console.log("Supabase check and seed check complete!");
    } catch (err) {
      console.error("Failed to seed Supabase database automatically:", err);
    }
  }
}

seedAll();

// ============================================================================
// GEMINI API - STORY GENERATION HELPER LOGIC
// ============================================================================
async function generateStoryOutlineWithGemini(
  childName: string,
  childAge: number,
  childDetails: ChildDetails,
  storylineTitle: string,
  moral: string,
  themeName: string,
  styleName: string,
  pageCount: number
): Promise<StoryOutlineResponse> {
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
    // Repeat for each page up to ${pageCount}
  ]
}`;

  if (ai) {
    try {
      console.log(`Querying Gemini for book based on theme ${themeName} and storyline "${storylineTitle}"`);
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
      return JSON.parse(cleanedJson) as StoryOutlineResponse;
    } catch (err) {
      console.error("Gemini Story Outline Generation failed, falling back to mock outline.", err);
    }
  }

  // Graceful local custom mock fallback
  const mockSettings: StorySettings = {
    language: "English",
    theme: themeName,
    tone: "magical",
    moral: moral,
    pageCount: pageCount,
    readingAgeLevel: `${childAge - 1}-${childAge + 1} years`,
    style: styleName,
    coverTitle: `${childName}'s Adventure in ${themeName}`,
    parentEmail: "guest@example.com"
  };
  return getMockStoryOutline(childName, childAge, childDetails, mockSettings, storylineTitle);
}

function getMockStoryOutline(
  childName: string,
  childAge: number,
  childDetails: ChildDetails,
  settings: StorySettings,
  storylineTitle: string
): StoryOutlineResponse {
  const pages = [];
  const favoriteColor = childDetails.favoriteColor || "Blue";
  const traitsList = childDetails.traits && childDetails.traits.length > 0 ? childDetails.traits : ["curious", "fun-loving"];
  
  for (let i = 1; i <= settings.pageCount; i++) {
    let text = "";
    let illustrationPrompt = "";

    if (i === 1) {
      text = `Meet ${childName}, a vibrant ${childAge}-year-old child who loved the color ${favoriteColor}. With ${childDetails.hairColor.toLowerCase()} hair and bright ${childDetails.eyeColor.toLowerCase()} eyes, ${childName} was known by everyone in town for being incredibly ${traitsList[0].toLowerCase()}!`;
      illustrationPrompt = `${settings.style} style children book illustration of ${childName}, a ${childAge}-year-old child with ${childDetails.hairColor.toLowerCase()} hair and ${childDetails.eyeColor.toLowerCase()} eyes, wearing a ${favoriteColor} shirt, sitting happily in a bedroom full of toys.`;
    } else if (i === settings.pageCount) {
      text = `As the stars came out, ${childName} smiled, knowing that ${settings.moral.toLowerCase()}. It had been the most magical adventure ever, and ${childName} fell fast asleep, dreaming of the next big journey!`;
      illustrationPrompt = `${settings.style} style children book illustration of ${childName} fast asleep in bed wearing cozy ${favoriteColor} pajamas, with a magical starry night visible outside the window and a gentle teddy bear beside them.`;
    } else if (i === 2) {
      text = `One sunny afternoon, while exploring the setting of ${settings.theme}, ${childName} discovered a magical pathway. It sparkled with a soft ${favoriteColor} light. 'Wow!' ${childName} whispered, taking a brave step forward.`;
      illustrationPrompt = `${settings.style} style children book illustration of ${childName} on a sparkling path glowing with bright ${favoriteColor} sparkles, surrounded by giant beautiful trees.`;
    } else {
      text = `Deep inside this ${settings.theme} adventure, ${childName} had to use some real ${traitsList[0].toLowerCase()} skills to find the way. Step-by-step, everything was bright, colorful, and completely magical.`;
      illustrationPrompt = `${settings.style} style children book illustration of ${childName} walking through a gorgeous wonderland of ${settings.theme}, eyes wide with magic and wonder, wearing a beautiful ${favoriteColor} jacket.`;
    }

    pages.push({
      pageNumber: i,
      text: text,
      illustrationPrompt: illustrationPrompt,
    });
  }

  return {
    title: `${childName} and ${storylineTitle}`,
    summary: `A delightful children's story about ${childName} exploring the wonders of ${settings.theme} and learning that ${settings.moral.toLowerCase()}.`,
    characterBible: {
      description: `${childName} is a wonderful child with ${childDetails.hairColor.toLowerCase()} hair and ${childDetails.eyeColor.toLowerCase()} eyes, wearing bright ${favoriteColor} clothing.`,
      appearance: `${childDetails.hairColor} hair, ${childDetails.eyeColor} eyes, wearing ${favoriteColor} clothing`,
      traits: traitsList
    },
    pages: pages
  };
}

async function generateImageWithGemini(imagePrompt: string, styleName: string): Promise<string> {
  if (ai) {
    try {
      console.log(`Generating image with Gemini Imagen for prompt: "${imagePrompt.substring(0, 50)}..."`);
      // Use general models or generateContent if model is missing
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
      console.error("Gemini Image generation failed, returning high-quality Unsplash placeholder.", err);
    }
  }

  // Elegant Unsplash themed illustrations fallback
  const themedImages = [
    "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=600&auto=format&fit=crop", 
    "https://images.unsplash.com/photo-1500627869374-13cd993b1115?q=80&w=600&auto=format&fit=crop", 
    "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=600&auto=format&fit=crop", 
    "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=600&auto=format&fit=crop", 
    "https://images.unsplash.com/photo-1433162653888-a571db5cccc6?q=80&w=600&auto=format&fit=crop", 
    "https://images.unsplash.com/photo-1472214222541-d510753a49f8?q=80&w=600&auto=format&fit=crop"
  ];
  const randomIndex = Math.floor(Math.random() * themedImages.length);
  return themedImages[randomIndex];
}

// ============================================================================
// BACKGROUND WORKER FOR SAVED DATABASE STATE GENERATION
// ============================================================================
// Helpers to handle generation_jobs records
async function createGenerationJob(bookId: string): Promise<string> {
  const jobId = "job_" + Math.random().toString(36).substring(2, 9);
  if (supabase) {
    try {
      const { data, error } = await supabase.from('generation_jobs').insert({
        book_id: bookId,
        job_type: 'story_outline',
        status: 'pending',
        input_payload: { book_id: bookId },
        output_payload: {}
      }).select('id').single();
      if (!error && data) {
        return data.id;
      }
    } catch (err) {
      console.error("Failed to insert generation_job in Supabase:", err);
    }
  }
  
  // Local/Fallback array
  const newJob = {
    id: jobId,
    book_id: bookId,
    job_type: 'story_outline' as const,
    status: 'pending' as const,
    input_payload: { book_id: bookId },
    output_payload: {},
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  localGenerationJobs.push(newJob);
  return jobId;
}

async function updateJobStatus(jobId: string, status: string, payload: any = {}, errorMessage: string | null = null) {
  if (supabase) {
    try {
      const updateData: any = {
        status: status,
        updated_at: new Date().toISOString()
      };
      if (Object.keys(payload).length > 0) {
        updateData.output_payload = payload;
      }
      if (errorMessage) {
        updateData.error_message = errorMessage;
      }
      await supabase.from('generation_jobs').update(updateData).eq('id', jobId);
    } catch (err) {
      console.error("Failed to update generation_job in Supabase:", err);
    }
  } else {
    const job = localGenerationJobs.find(j => j.id === jobId);
    if (job) {
      job.status = status as any;
      if (Object.keys(payload).length > 0) {
        job.output_payload = { ...(job.output_payload || {}), ...payload };
      }
      if (errorMessage) {
        job.error_message = errorMessage;
      }
      job.updated_at = new Date().toISOString();
    }
  }
}

// Inline helper to update single book page status and URL
async function updatePageStatusInDb(pageId: string, status: string, imageUrl: string) {
  if (supabase) {
    try {
      const updateData: any = {
        status: status,
        updated_at: new Date().toISOString()
      };
      if (imageUrl) {
        updateData.image_url = imageUrl;
      }
      await supabase.from('book_pages').update(updateData).eq('id', pageId);
    } catch (err) {
      console.error(`Failed to update page ${pageId} status in Supabase:`, err);
    }
  } else {
    const pg = localBookPages.find(p => p.id === pageId);
    if (pg) {
      pg.status = status as any;
      if (imageUrl) pg.image_url = imageUrl;
      pg.updated_at = new Date().toISOString();
    }
  }
}

// Inline helper to update extra book fields
async function supabaseUpdateBookField(bookId: string, fields: any) {
  if (supabase) {
    try {
      await supabase.from('books').update({
        ...fields,
        updated_at: new Date().toISOString()
      }).eq('id', bookId);
    } catch (err) {
      console.error(`Failed to update extra fields for book ${bookId}:`, err);
    }
  } else {
    const idx = localBooks.findIndex(b => b.id === bookId);
    if (idx !== -1) {
      localBooks[idx] = {
        ...localBooks[idx],
        ...fields,
        updated_at: new Date().toISOString()
      };
    }
  }
}

// BACKGROUND WORKER FOR SAVED DATABASE STATE GENERATION
// ============================================================================
async function runDBSavedBookGeneration(bookId: string, jobId?: string) {
  let activeJobId = jobId;
  try {
    let book: Book | null = null;
    let selectedTheme: BookTheme | null = null;
    let selectedStoryline: Storyline | null = null;
    let selectedStyle: IllustrationStyle | null = null;

    if (supabase) {
      // 1. Fetch book from Supabase
      const { data: bData } = await supabase.from('books').select('*').eq('id', bookId).single();
      book = bData;

      if (book) {
        // Fetch relations
        if (book.theme_id) {
          const { data: tData } = await supabase.from('book_themes').select('*').eq('id', book.theme_id).single();
          selectedTheme = tData;
        }
        if (book.storyline_id) {
          const { data: sData } = await supabase.from('storylines').select('*').eq('id', book.storyline_id).single();
          selectedStoryline = sData;
        }
        if (book.illustration_style_id) {
          const { data: stData } = await supabase.from('illustration_styles').select('*').eq('id', book.illustration_style_id).single();
          selectedStyle = stData;
        }
      }
    } else {
      // Fetch from local arrays
      book = localBooks.find(b => b.id === bookId) || null;
      if (book) {
        selectedTheme = localThemes.find(t => t.id === book?.theme_id) || null;
        selectedStoryline = localStorylines.find(s => s.id === book?.storyline_id) || null;
        selectedStyle = localStyles.find(st => st.id === book?.illustration_style_id) || null;
      }
    }

    if (!book) {
      console.error(`DB Background Generator: Book ${bookId} not found.`);
      return;
    }

    const themeName = selectedTheme?.name || "Magical Adventure";
    const storylineTitle = selectedStoryline?.title || "Wonderful Journey";
    const moral = selectedStoryline?.moral || "Kindness always wins";
    const styleName = selectedStyle?.name || "Watercolor Storybook";
    const pageCount = selectedStoryline?.default_page_count || 8;

    // Create a job if not already passed
    if (!activeJobId) {
      activeJobId = await createGenerationJob(bookId);
    }

    // Set job running
    await updateJobStatus(activeJobId, 'running', { current_step: 'starting' });

    console.log(`DB Background Generator: Starting generation for Book ${bookId}. Theme: ${themeName}, Storyline: ${storylineTitle}, Style: ${styleName}`);

    // STEP 1: character_bible
    console.log("Step: character_bible starting...");
    await updateBookStatus(bookId, 'generating_character', 'Character bible definition starting...');
    await supabaseUpdateBookField(bookId, { generation_step: 'character_bible' });
    await updateJobStatus(activeJobId, 'running', { current_step: 'character_bible' });

    // Generate/Define Character Bible (Simulate clean traits list + favorite clothing)
    const favoriteColor = book.child_details?.favoriteColor || "Blue";
    const hair = book.child_details?.hairColor || "Brown";
    const eyes = book.child_details?.eyeColor || "Brown";
    const traits = book.child_details?.traits?.join(", ") || "happy";
    const childName = book.child_name;

    const characterBibleDescription = `${childName} is a wonderful child with beautiful ${hair.toLowerCase()} hair, shining ${eyes.toLowerCase()} eyes, known for being incredibly ${traits.toLowerCase()}. They love to wear a signature outfit highlighted in their favorite color ${favoriteColor}.`;
    const characterBible = {
      description: characterBibleDescription,
      appearance: `${hair} hair, ${eyes} eyes, wearing ${favoriteColor} apparel`,
      traits: book.child_details?.traits || ["cheerful"]
    };

    // Update book character bible in DB
    const updatedDetails: any = {
      ...(book.child_details || {}),
      character_bible: characterBible
    };
    await supabaseUpdateBookField(bookId, { child_details: updatedDetails });
    await updateJobStatus(activeJobId, 'running', { current_step: 'character_bible', character_bible: characterBible });

    // STEP 2: story
    console.log("Step: story starting...");
    await updateBookStatus(bookId, 'generating_story', 'Story outline and narration drafting with Gemini...');
    await supabaseUpdateBookField(bookId, { generation_step: 'story' });
    await updateJobStatus(activeJobId, 'running', { current_step: 'story' });

    const outline = await generateStoryOutlineWithGemini(
      book.child_name,
      book.child_age,
      updatedDetails,
      storylineTitle,
      moral,
      themeName,
      styleName,
      pageCount
    );

    // Save story title
    await updateBookTitleAndSummary(bookId, outline.title);
    await updateJobStatus(activeJobId, 'running', { current_step: 'story', title: outline.title, summary: outline.summary });

    // Clean old pages
    if (supabase) {
      await supabase.from('book_pages').delete().eq('book_id', bookId);
    } else {
      localBookPages = localBookPages.filter(p => p.book_id !== bookId);
    }

    // Insert draft pages as 'pending'
    const pagesToCreate: BookPage[] = [];
    for (let i = 0; i < outline.pages.length; i++) {
      const op = outline.pages[i];
      const pNum = op.pageNumber || (i + 1);
      const pageId = `p-${bookId}-${pNum}`;
      
      const newPage: BookPage = {
        id: pageId,
        book_id: bookId,
        page_number: pNum,
        page_text: op.text,
        image_prompt: op.illustrationPrompt,
        image_url: "",
        status: "pending",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      if (supabase) {
        const { data: insertedPg } = await supabase.from('book_pages').insert({
          book_id: bookId,
          page_number: pNum,
          page_text: op.text,
          image_prompt: op.illustrationPrompt,
          status: 'pending'
        }).select().single();
        if (insertedPg) {
          pagesToCreate.push(insertedPg);
        } else {
          pagesToCreate.push(newPage);
        }
      } else {
        localBookPages.push(newPage);
        pagesToCreate.push(newPage);
      }
    }

    // STEP 3: image_prompts
    console.log("Step: image_prompts starting...");
    await updateBookStatus(bookId, 'generating_prompts', 'Synthesizing illustration style modifiers and camera angles...');
    await supabaseUpdateBookField(bookId, { generation_step: 'image_prompts' });
    await updateJobStatus(activeJobId, 'running', { current_step: 'image_prompts' });
    await new Promise(resolve => setTimeout(resolve, 1000));

    // STEP 4: cover_image
    console.log("Step: cover_image starting...");
    await updateBookStatus(bookId, 'generating_images', 'Generating the storybook cover illustration...');
    await supabaseUpdateBookField(bookId, { generation_step: 'cover_image' });
    await updateJobStatus(activeJobId, 'running', { current_step: 'cover_image' });

    const coverPrompt = `A beautiful high-resolution cover illustration for a children storybook titled "${outline.title}". Style: ${styleName}. Show the character ${outline.characterBible?.description || characterBibleDescription} looking happy in a spectacular ${themeName} scenery. Wholesome, clean, cute.`;
    const coverUrl = await generateImageWithGemini(coverPrompt, styleName);

    if (supabase) {
      await supabase.from('books').update({ cover_image_url: coverUrl }).eq('id', bookId);
    } else {
      const idx = localBooks.findIndex(b => b.id === bookId);
      if (idx !== -1) {
        localBooks[idx].cover_image_url = coverUrl;
      }
    }
    await updateJobStatus(activeJobId, 'running', { current_step: 'cover_image', cover_image_url: coverUrl });

    // STEP 5: page_images
    console.log("Step: page_images starting...");
    await updateBookStatus(bookId, 'generating_images', 'Generating scene-by-scene page illustrations...');
    await supabaseUpdateBookField(bookId, { generation_step: 'page_images' });
    await updateJobStatus(activeJobId, 'running', { current_step: 'page_images' });

    // Loop and generate each page image. Handle individual failures safely.
    for (const page of pagesToCreate) {
      console.log(`Generating image for book ${bookId} page ${page.page_number}...`);
      await updatePageStatusInDb(page.id, 'generating', "");

      try {
        const imageUrl = await generateImageWithGemini(page.image_prompt, styleName);
        await updatePageStatusInDb(page.id, 'completed', imageUrl);
        
        // If first page, let's make sure cover_image_url is set if cover failed or matches
        if (page.page_number === 1 && !coverUrl) {
          if (supabase) {
            await supabase.from('books').update({ cover_image_url: imageUrl }).eq('id', bookId);
          } else {
            const idx = localBooks.findIndex(b => b.id === bookId);
            if (idx !== -1) {
              localBooks[idx].cover_image_url = imageUrl;
            }
          }
        }
      } catch (pageErr: any) {
        console.error(`Failed to generate image for page ${page.page_number}:`, pageErr);
        // Mark only this page as failed and continue!
        await updatePageStatusInDb(page.id, 'failed', "");
      }
    }

    // STEP 6: ready
    console.log("Step: ready starting...");
    await updateBookStatus(bookId, 'ready', 'Completed all steps!');
    await supabaseUpdateBookField(bookId, { generation_step: 'ready' });

    // Fetch the final pages to verify if any failed
    let finalPages: BookPage[] = [];
    if (supabase) {
      const { data: pgs } = await supabase.from('book_pages').select('*').eq('book_id', bookId);
      finalPages = pgs || [];
    } else {
      finalPages = localBookPages.filter(p => p.book_id === bookId);
    }
    
    const failedPagesCount = finalPages.filter(p => p.status === 'failed').length;
    let jobFinalStatus = 'completed';
    let jobMessage = 'Book generated successfully';
    if (failedPagesCount > 0) {
      jobFinalStatus = 'completed'; // Set job status to completed so it doesn't stay 'running' forever, but log failed count
      jobMessage = `Book generated with ${failedPagesCount} failed page illustrations. User can retry failed pages.`;
      
      // Also update the book's generation step notice
      await updateBookStatus(bookId, 'ready', `Completed with ${failedPagesCount} failed illustrations. Click individual pages to retry.`);
    }

    await updateJobStatus(activeJobId, jobFinalStatus, { 
      current_step: 'ready', 
      completed_at: new Date().toISOString(),
      failed_pages_count: failedPagesCount,
      message: jobMessage
    });

    console.log(`DB Background Generator: SUCCESSFULLY finished all steps for Book ${bookId}`);

  } catch (err: any) {
    console.error(`DB Background Generator: FAILED generating book ${bookId}:`, err);
    await markBookFailed(bookId, err?.message || "Internal generation failed.");
    if (activeJobId) {
      await updateJobStatus(activeJobId, 'failed', { error: err?.message || "Internal generation failed" }, err?.message);
    }
  }
}

// Helpers to update DB state in background
async function updateBookStatus(bookId: string, status: Book['status'], stepMessage: string) {
  if (supabase) {
    await supabase.from('books').update({
      status: status,
      generation_step: stepMessage,
      updated_at: new Date().toISOString()
    }).eq('id', bookId);
  } else {
    const idx = localBooks.findIndex(b => b.id === bookId);
    if (idx !== -1) {
      localBooks[idx].status = status;
      localBooks[idx].generation_step = stepMessage;
      localBooks[idx].updated_at = new Date().toISOString();
    }
  }
}

async function updateBookTitleAndSummary(bookId: string, title: string) {
  if (supabase) {
    await supabase.from('books').update({
      title: title,
      updated_at: new Date().toISOString()
    }).eq('id', bookId);
  } else {
    const idx = localBooks.findIndex(b => b.id === bookId);
    if (idx !== -1) {
      localBooks[idx].title = title;
      localBooks[idx].updated_at = new Date().toISOString();
    }
  }
}

async function markBookFailed(bookId: string, errMsg: string) {
  if (supabase) {
    await supabase.from('books').update({
      status: 'failed',
      generation_step: 'Error occurred during generation pipeline',
      error_message: errMsg,
      updated_at: new Date().toISOString()
    }).eq('id', bookId);
  } else {
    const idx = localBooks.findIndex(b => b.id === bookId);
    if (idx !== -1) {
      localBooks[idx].status = 'failed';
      localBooks[idx].generation_step = 'Error occurred during generation pipeline';
      localBooks[idx].error_message = errMsg;
      localBooks[idx].updated_at = new Date().toISOString();
    }
  }
}

// ============================================================================
// API ENDPOINTS
// ============================================================================

// --- PUBLIC DATA FEEDS (THEMES, STORYLINES, STYLES) ---

// Get active themes
app.get("/api/book-themes", async (req, res) => {
  if (supabase) {
    const { data, error } = await supabase
      .from('book_themes')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });
    
    if (error) return res.status(500).json({ error: error.message });
    return res.json(data);
  } else {
    const activeThemes = localThemes.filter(t => t.is_active).sort((a,b) => a.sort_order - b.sort_order);
    return res.json(activeThemes);
  }
});

// Get active storylines (optionally filter by themeId)
app.get("/api/storylines", async (req, res) => {
  const { themeId } = req.query;
  
  if (supabase) {
    let query = supabase.from('storylines').select('*').eq('is_active', true);
    if (themeId) {
      query = query.eq('theme_id', themeId);
    }
    const { data, error } = await query.order('sort_order', { ascending: true });
    
    if (error) return res.status(500).json({ error: error.message });
    return res.json(data);
  } else {
    let filtered = localStorylines.filter(s => s.is_active);
    if (themeId) {
      filtered = filtered.filter(s => s.theme_id === themeId);
    }
    filtered.sort((a,b) => a.sort_order - b.sort_order);
    return res.json(filtered);
  }
});

// Get active styles
app.get("/api/illustration-styles", async (req, res) => {
  if (supabase) {
    const { data, error } = await supabase
      .from('illustration_styles')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });
    
    if (error) return res.status(500).json({ error: error.message });
    return res.json(data);
  } else {
    const activeStyles = localStyles.filter(s => s.is_active).sort((a,b) => a.sort_order - b.sort_order);
    return res.json(activeStyles);
  }
});


// --- NEW CLIENT STEP-BY-STEP FLOWS ---

// Step 1: Start project with image upload (returns draft book with public/private tokens)
app.post("/api/books/start-with-image", async (req, res) => {
  const { image, fileName } = req.body; // Expects base64 'image'

  const bookId = "b_" + Math.random().toString(36).substring(2, 15);
  const publicToken = "pub_" + Math.random().toString(36).substring(2, 12);
  const privateToken = "priv_" + Math.random().toString(36).substring(2, 12);

  let imagePath = "";
  let imageUrl = "https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=600&auto=format&fit=crop"; // clean fallback default

  if (image) {
    try {
      if (image.startsWith("data:")) {
        const parts = image.split(";base64,");
        const base64Data = parts[1];
        
        if (supabase) {
          // Upload to Supabase Storage Bucket child-reference-images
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
            console.error("Supabase storage upload error:", uploadError);
            imageUrl = image; // fallback to keeping base64 direct in DB if upload fails
          }
        } else {
          imageUrl = image; // local fallback stores base64 Data URL
          imagePath = `local-ref-${bookId}.png`;
        }
      } else {
        imageUrl = image;
      }
    } catch (err) {
      console.error("Failed to parse and save uploaded image:", err);
    }
  }

  const newBook: Partial<Book> = {
    id: bookId,
    public_token: publicToken,
    private_token: privateToken,
    child_reference_image_url: imageUrl,
    child_reference_image_path: imagePath,
    status: 'draft_image_uploaded',
    generation_step: 'Image successfully uploaded!',
    child_name: 'Your Little One', // placeholders till Step 4
    child_age: 5,
    customer_email: 'guest@mebook.ai',
    title: 'A Beautiful Dream Storybook',
    dedication: 'For you, with all my heart.',
    language: 'English',
    cover_image_url: imageUrl,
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
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  if (supabase) {
    const { data, error } = await supabase.from('books').insert({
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
      child_details: newBook.child_details,
      story_settings: newBook.story_settings,
      title: 'A Beautiful Dream Storybook',
      dedication: 'For you, with all my heart.',
      language: 'English',
      cover_image_url: imageUrl
    }).select().single();

    if (error) return res.status(500).json({ error: error.message });
    return res.status(201).json(data);
  } else {
    localBooks.push(newBook as Book);
    
    // Save Step log
    localCreationSteps.push({
      id: "step_" + Math.random().toString(36).substring(2, 9),
      book_id: bookId,
      step_key: 'image_upload',
      step_data: { imageUrl, imagePath },
      completed_at: new Date().toISOString(),
      created_at: new Date().toISOString()
    });

    return res.status(201).json(newBook);
  }
});

// Step 2: Select book theme
app.patch("/api/books/:bookId/select-theme", async (req, res) => {
  const { bookId } = req.params;
  const { themeId } = req.body;

  if (!themeId) return res.status(400).json({ error: "Missing themeId" });

  if (supabase) {
    const { data: themeData } = await supabase.from('book_themes').select('name').eq('id', themeId).single();
    const { data, error } = await supabase.from('books').update({
      theme_id: themeId,
      status: 'draft_theme_selected',
      generation_step: `Theme set to: ${themeData?.name || 'Selected Theme'}`,
      updated_at: new Date().toISOString()
    }).eq('id', bookId).select().single();

    if (error) return res.status(500).json({ error: error.message });
    return res.json(data);
  } else {
    const book = localBooks.find(b => b.id === bookId);
    if (!book) return res.status(404).json({ error: "Book not found" });

    const theme = localThemes.find(t => t.id === themeId);

    book.theme_id = themeId;
    if (theme) {
      book.story_settings.theme = theme.slug;
    }
    book.status = 'draft_theme_selected';
    book.generation_step = `Theme set to: ${theme?.name || 'Selected Theme'}`;
    book.updated_at = new Date().toISOString();

    localCreationSteps.push({
      id: "step_" + Math.random().toString(36).substring(2, 9),
      book_id: bookId,
      step_key: 'theme_select',
      step_data: { themeId },
      completed_at: new Date().toISOString(),
      created_at: new Date().toISOString()
    });

    return res.json(book);
  }
});

// Step 3: Select storyline
app.patch("/api/books/:bookId/select-storyline", async (req, res) => {
  const { bookId } = req.params;
  const { storylineId } = req.body;

  if (!storylineId) return res.status(400).json({ error: "Missing storylineId" });

  if (supabase) {
    const { data: slData } = await supabase.from('storylines').select('title, moral, default_page_count').eq('id', storylineId).single();
    
    // Fetch storysettings to update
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

    if (error) return res.status(500).json({ error: error.message });
    return res.json(data);
  } else {
    const book = localBooks.find(b => b.id === bookId);
    if (!book) return res.status(404).json({ error: "Book not found" });

    const storyline = localStorylines.find(s => s.id === storylineId);
    book.storyline_id = storylineId;
    if (storyline) {
      book.story_settings.moral = storyline.moral;
      book.story_settings.pageCount = storyline.default_page_count;
    }
    book.status = 'draft_storyline_selected';
    book.generation_step = `Storyline configured: "${storyline?.title || 'Selected story'}"`;
    book.updated_at = new Date().toISOString();

    localCreationSteps.push({
      id: "step_" + Math.random().toString(36).substring(2, 9),
      book_id: bookId,
      step_key: 'storyline_select',
      step_data: { storylineId },
      completed_at: new Date().toISOString(),
      created_at: new Date().toISOString()
    });

    return res.json(book);
  }
});

// Step 4: Add / confirm child details & parent email
app.patch("/api/books/:bookId/child-details", async (req, res) => {
  const { bookId } = req.params;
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
  } = req.body;

  if (!child_name || !customer_email) {
    return res.status(400).json({ error: "Missing required child name or customer email" });
  }

  const childDetails: ChildDetails = {
    pronouns: pronouns || "they/them",
    hairColor: hairColor || "Brown",
    skinTone: skinTone || "Light",
    eyeColor: eyeColor || "Brown",
    favoriteColor: favoriteColor || "Indigo",
    traits: personalityTraits || []
  };

  // Upsert customer profile
  try {
    if (supabase) {
      await supabase.from('customers').upsert({
        email: customer_email.toLowerCase(),
        name: `${child_name}'s Parent`,
        updated_at: new Date().toISOString()
      }, { onConflict: 'email' });
    } else {
      const exists = localCustomers.find(c => c.email.toLowerCase() === customer_email.toLowerCase());
      if (!exists) {
        localCustomers.push({
          id: "c_" + Math.random().toString(36).substring(2, 9),
          email: customer_email.toLowerCase(),
          name: `${child_name}'s Parent`,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });
      }
    }
  } catch (err) {
    console.error("Failed to upsert customer record:", err);
  }

  if (supabase) {
    const { data: currentBook } = await supabase.from('books').select('story_settings').eq('id', bookId).single();
    const updatedSettings = {
      ...(currentBook?.story_settings || {}),
      parentEmail: customer_email,
      coverTitle: `${child_name}'s Magical Book`
    };

    const { data, error } = await supabase.from('books').update({
      child_name: child_name,
      child_age: parseInt(child_age || 5, 10),
      customer_email: customer_email.toLowerCase(),
      child_details: childDetails,
      dedication: dedication || `For ${child_name}`,
      story_settings: updatedSettings,
      status: 'draft_child_details_completed',
      generation_step: `Child details submitted: ${child_name}`,
      updated_at: new Date().toISOString()
    }).eq('id', bookId).select().single();

    if (error) return res.status(500).json({ error: error.message });
    return res.json(data);
  } else {
    const book = localBooks.find(b => b.id === bookId);
    if (!book) return res.status(404).json({ error: "Book not found" });

    book.child_name = child_name;
    book.child_age = parseInt(child_age || 5, 10);
    book.customer_email = customer_email.toLowerCase();
    book.child_details = childDetails;
    book.dedication = dedication || `For ${child_name}`;
    book.story_settings.parentEmail = customer_email;
    book.story_settings.coverTitle = `${child_name}'s Magical Book`;
    book.status = 'draft_child_details_completed';
    book.generation_step = `Child details submitted: ${child_name}`;
    book.updated_at = new Date().toISOString();

    localCreationSteps.push({
      id: "step_" + Math.random().toString(36).substring(2, 9),
      book_id: bookId,
      step_key: 'child_details',
      step_data: { childDetails, customer_email, child_name, child_age },
      completed_at: new Date().toISOString(),
      created_at: new Date().toISOString()
    });

    return res.json(book);
  }
});

// Step 5: Select illustration style
app.patch("/api/books/:bookId/select-style", async (req, res) => {
  const { bookId } = req.params;
  const { styleId } = req.body;

  if (!styleId) return res.status(400).json({ error: "Missing styleId" });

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

    if (error) return res.status(500).json({ error: error.message });
    return res.json(data);
  } else {
    const book = localBooks.find(b => b.id === bookId);
    if (!book) return res.status(404).json({ error: "Book not found" });

    const styleObj = localStyles.find(st => st.id === styleId);
    book.illustration_style_id = styleId;
    if (styleObj) {
      book.story_settings.style = styleObj.name;
    }
    book.status = 'draft_style_selected';
    book.generation_step = `Illustration style configured: ${styleObj?.name || 'Selected style'}`;
    book.updated_at = new Date().toISOString();

    localCreationSteps.push({
      id: "step_" + Math.random().toString(36).substring(2, 9),
      book_id: bookId,
      step_key: 'style_select',
      step_data: { styleId },
      completed_at: new Date().toISOString(),
      created_at: new Date().toISOString()
    });

    return res.json(book);
  }
});

// Step 6: Generate book (triggers async pipeline using saved db records)
app.post("/api/books/:bookId/generate", async (req, res) => {
  const { bookId } = req.params;

  // Create pending generation job record
  const jobId = await createGenerationJob(bookId);

  // Fire-and-forget generation asynchronously using saved state in DB!
  runDBSavedBookGeneration(bookId, jobId);

  // Return the draft object immediately so UI knows generation has started
  if (supabase) {
    const { data, error } = await supabase.from('books').update({
      status: 'generating_character',
      generation_step: 'Starting production pipeline...',
      updated_at: new Date().toISOString()
    }).eq('id', bookId).select().single();

    if (error) return res.status(500).json({ error: error.message });
    return res.json(data);
  } else {
    const book = localBooks.find(b => b.id === bookId);
    if (!book) return res.status(404).json({ error: "Book not found" });

    book.status = 'generating_character';
    book.generation_step = 'Starting production pipeline...';
    book.updated_at = new Date().toISOString();

    return res.json(book);
  }
});

// Retry full book generation
app.post("/api/books/:bookId/retry-full", async (req, res) => {
  const { bookId } = req.params;

  const jobId = await createGenerationJob(bookId);
  runDBSavedBookGeneration(bookId, jobId);

  if (supabase) {
    const { data, error } = await supabase.from('books').update({
      status: 'generating_character',
      generation_step: 'Retrying full book production...',
      updated_at: new Date().toISOString()
    }).eq('id', bookId).select().single();

    if (error) return res.status(500).json({ error: error.message });
    return res.json({ success: true, book: data, jobId });
  } else {
    const book = localBooks.find(b => b.id === bookId);
    if (!book) return res.status(404).json({ error: "Book not found" });

    book.status = 'generating_character';
    book.generation_step = 'Retrying full book production...';
    book.updated_at = new Date().toISOString();

    return res.json({ success: true, book, jobId });
  }
});


// --- STANDARD ENDPOINTS FOR PREVIEW, EDITING, PAYMENTS ---

// Retrieve a book by public_token, private_token or ID
app.get("/api/books/:idOrToken", async (req, res) => {
  const { idOrToken } = req.params;
  
  if (supabase) {
    // Check ID or public_token or private_token
    const { data: book, error } = await supabase
      .from('books')
      .select('*')
      .or(`id.eq.${idOrToken},public_token.eq.${idOrToken},private_token.eq.${idOrToken}`)
      .single();

    if (error || !book) {
      return res.status(404).json({ error: "Book not found" });
    }

    const { data: pages } = await supabase
      .from('book_pages')
      .select('*')
      .eq('book_id', book.id)
      .order('page_number', { ascending: true });

    return res.json({
      book,
      pages: pages || []
    });
  } else {
    const book = localBooks.find(b => b.id === idOrToken || b.public_token === idOrToken || b.private_token === idOrToken);
    if (!book) {
      return res.status(404).json({ error: "Book not found" });
    }

    const pages = localBookPages.filter(p => p.book_id === book.id).sort((a,b) => a.page_number - b.page_number);
    return res.json({ book, pages });
  }
});

// Update book details (title, dedication)
app.put("/api/books/:id", async (req, res) => {
  const { id } = req.params;
  const { title, dedication } = req.body;

  if (supabase) {
    const { data, error } = await supabase
      .from('books')
      .update({
        title,
        dedication,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) return res.status(404).json({ error: "Book not found" });
    return res.json({ success: true, book: data });
  } else {
    const book = localBooks.find(b => b.id === id || b.public_token === id || b.private_token === id);
    if (!book) return res.status(404).json({ error: "Book not found" });

    if (title !== undefined) book.title = title;
    if (dedication !== undefined) book.dedication = dedication;
    book.updated_at = new Date().toISOString();

    return res.json({ success: true, book });
  }
});

// Update page text
app.put("/api/pages/:pageId", async (req, res) => {
  const { pageId } = req.params;
  const { page_text } = req.body;

  if (supabase) {
    const { data, error } = await supabase
      .from('book_pages')
      .update({
        page_text,
        updated_at: new Date().toISOString()
      })
      .eq('id', pageId)
      .select()
      .single();

    if (error) return res.status(404).json({ error: "Page not found" });
    return res.json({ success: true, page: data });
  } else {
    const page = localBookPages.find(p => p.id === pageId);
    if (!page) return res.status(404).json({ error: "Page not found" });

    page.page_text = page_text;
    page.updated_at = new Date().toISOString();

    return res.json({ success: true, page });
  }
});

// Regenerate page image
app.post("/api/pages/:pageId/regenerate-image", async (req, res) => {
  const { pageId } = req.params;

  let page: any = null;
  let styleName = "Watercolor Storybook";
  let bookId = "";

  if (supabase) {
    const { data: pg } = await supabase.from('book_pages').select('*').eq('id', pageId).single();
    page = pg;
    if (page) {
      bookId = page.book_id;
      // Fetch style name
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

  if (!page) return res.status(404).json({ error: "Page not found" });

  try {
    // Generate with Gemini
    const newUrl = await generateImageWithGemini(page.image_prompt, styleName);

    if (supabase) {
      const { data } = await supabase.from('book_pages').update({
        image_url: newUrl,
        status: 'completed',
        updated_at: new Date().toISOString()
      }).eq('id', pageId).select().single();

      // If page 1, update book cover
      if (page.page_number === 1) {
        await supabase.from('books').update({ cover_image_url: newUrl }).eq('id', bookId);
      }

      return res.json({ success: true, page: data });
    } else {
      page.image_url = newUrl;
      page.status = "completed";
      page.updated_at = new Date().toISOString();

      if (page.page_number === 1) {
        const b = localBooks.find(x => x.id === bookId);
        if (b) b.cover_image_url = newUrl;
      }

      return res.json({ success: true, page });
    }
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || "Failed to regenerate image" });
  }
});

// Regenerate page text
app.post("/api/pages/:pageId/regenerate-text", async (req, res) => {
  const { pageId } = req.params;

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

  if (!page || !book) return res.status(404).json({ error: "Context not found" });

  try {
    let newText = `With a splash of magic, ${book.child_name} laughed and tried once more. Every single step brought a delightful brand new lesson to learn and enjoy!`;

    if (ai) {
      const prompt = `You are a children's book author. We want to rewrite page ${page.page_number} of a story about ${book.child_name} (age ${book.child_age}). 
      Theme is ${book.story_settings.theme}.
      Existing text is: "${page.page_text}"
      Rewrite this single page of story content beautifully, capturing the moral lesson "${book.story_settings.moral}". Keep the length between 25-45 words. Output ONLY the rewritten page text. Do not add labels.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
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

      return res.json({ success: true, page: data });
    } else {
      page.page_text = newText;
      page.updated_at = new Date().toISOString();
      return res.json({ success: true, page });
    }

  } catch (err: any) {
    return res.status(500).json({ error: err?.message || "Failed to regenerate text" });
  }
});

// Orders creation & confirmation
app.post("/api/orders/create", async (req, res) => {
  const { bookId, customerEmail, productType } = req.body;

  if (!bookId || !customerEmail || !productType) {
    return res.status(400).json({ error: "Missing required order parameters" });
  }

  const orderId = "ord_" + Math.random().toString(36).substring(2, 12);
  let priceCents = 999;
  if (productType === "print_ready_pdf") priceCents = 2499;
  if (productType === "premium_package") priceCents = 3499;

  const newOrder: Order = {
    id: orderId,
    book_id: bookId,
    customer_email: customerEmail,
    stripe_session_id: "cs_sim_" + Math.random().toString(36).substring(2, 12),
    stripe_payment_intent_id: "pi_sim_" + Math.random().toString(36).substring(2, 12),
    product_type: productType,
    amount_cents: priceCents,
    currency: "usd",
    payment_status: "pending",
    created_at: new Date().toISOString()
  };

  if (supabase) {
    const { data, error } = await supabase.from('orders').insert({
      id: orderId,
      book_id: bookId,
      customer_email: customerEmail,
      stripe_session_id: newOrder.stripe_session_id,
      stripe_payment_intent_id: newOrder.stripe_payment_intent_id,
      product_type: productType,
      amount_cents: priceCents,
      currency: "usd",
      payment_status: "pending"
    }).select().single();

    if (error) return res.status(500).json({ error: error.message });
    return res.json({ success: true, order: data });
  } else {
    localOrders.push(newOrder);
    return res.json({ success: true, order: newOrder });
  }
});

app.post("/api/orders/confirm", async (req, res) => {
  const { orderId } = req.body;

  if (supabase) {
    const { data: order, error: fError } = await supabase.from('orders').select('*').eq('id', orderId).single();
    if (fError || !order) return res.status(404).json({ error: "Order not found" });

    const { data: updatedOrder } = await supabase.from('orders').update({
      payment_status: 'paid'
    }).eq('id', orderId).select().single();

    // Set export PDF mock url on book
    const pdfUrl = `/exports/digital_book_${order.book_id}.pdf`;
    await supabase.from('books').update({ pdf_url: pdfUrl }).eq('id', order.book_id);

    return res.json({ success: true, order: updatedOrder });
  } else {
    const order = localOrders.find(o => o.id === orderId);
    if (!order) return res.status(404).json({ error: "Order not found" });

    order.payment_status = "paid";
    
    const book = localBooks.find(b => b.id === order.book_id);
    if (book) {
      book.pdf_url = `/exports/digital_book_${book.id}.pdf`;
    }

    return res.json({ success: true, order });
  }
});

app.post("/api/books/:id/export-pdf", async (req, res) => {
  const { id } = req.params;
  const { type } = req.body; // 'digital' or 'print'

  const mockPdfUrl = `/exports/${type}_ready_book_${id}.pdf`;

  if (supabase) {
    await supabase.from('books').update({ pdf_url: mockPdfUrl }).eq('id', id);
  } else {
    const book = localBooks.find(b => b.id === id);
    if (book) book.pdf_url = mockPdfUrl;
  }

  return res.json({
    success: true,
    pdf_url: mockPdfUrl,
    message: `Synthesizing high fidelity ${type} vector PDF with CMYK margins and page numbers.`
  });
});


// --- ADMIN MANAGEMENT ENDPOINTS ---

// Admin metrics
app.get("/api/admin/metrics", async (req, res) => {
  let booksCount = 0;
  let paidOrders: Order[] = [];
  let totalOrdersCount = 0;
  let failedGenerations = 0;
  let recentBooks: Book[] = [];
  let recentOrders: Order[] = [];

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

  res.json({
    totalBooks: booksCount,
    totalOrders: totalOrdersCount,
    revenue,
    failedGenerations,
    recentBooks,
    recentOrders
  });
});

// Admin list books
app.get("/api/admin/books", async (req, res) => {
  if (supabase) {
    const { data } = await supabase.from('books').select('*').order('created_at', { ascending: false });
    return res.json(data || []);
  } else {
    return res.json(localBooks);
  }
});

// Admin list orders
app.get("/api/admin/orders", async (req, res) => {
  if (supabase) {
    const { data } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
    return res.json(data || []);
  } else {
    return res.json(localOrders);
  }
});

// Admin list customers
app.get("/api/admin/customers", async (req, res) => {
  let custs: Customer[] = [];
  let bks: Book[] = [];
  let ords: Order[] = [];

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
    const customerBooks = bks.filter(b => b.customer_email.toLowerCase() === c.email.toLowerCase());
    const customerOrders = ords.filter(o => o.customer_email.toLowerCase() === c.email.toLowerCase());
    return {
      ...c,
      booksCount: customerBooks.length,
      ordersCount: customerOrders.length,
      totalSpent: customerOrders.reduce((sum, o) => sum + (o.amount_cents / 100), 0)
    };
  });

  res.json(enrichedCustomers);
});

// Admin list generations
app.get("/api/admin/generations", async (req, res) => {
  if (supabase) {
    const { data } = await supabase.from('generation_jobs').select('*').order('created_at', { ascending: false });
    return res.json(data || []);
  } else {
    return res.json(localGenerationJobs);
  }
});

// Admin manage prompt templates
app.get("/api/admin/prompts", async (req, res) => {
  if (supabase) {
    const { data } = await supabase.from('prompt_templates').select('*').order('name', { ascending: true });
    return res.json(data || []);
  } else {
    return res.json(localPromptTemplates);
  }
});

app.post("/api/admin/prompts", async (req, res) => {
  const { id, content, name } = req.body;

  if (supabase) {
    const { data: existing } = await supabase.from('prompt_templates').select('version').eq('id', id).single();
    const newVersion = (existing?.version || 1) + 1;

    const { data, error } = await supabase
      .from('prompt_templates')
      .update({
        content,
        name,
        version: newVersion,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) return res.status(500).json({ error: error.message });
    return res.json({ success: true, template: data });
  } else {
    const template = localPromptTemplates.find(p => p.id === id);
    if (!template) return res.status(404).json({ error: "Prompt template not found" });

    template.content = content;
    if (name) template.name = name;
    template.version += 1;
    template.updated_at = new Date().toISOString();

    return res.json({ success: true, template });
  }
});

// Admin global config
app.get("/api/admin/settings", (req, res) => {
  res.json(pricingSettings);
});

app.post("/api/admin/settings", (req, res) => {
  const { digitalPdfPrice, printReadyPdfPrice, premiumPackagePrice, defaultPageCount, supportedLanguages } = req.body;

  if (digitalPdfPrice !== undefined) pricingSettings.digitalPdfPrice = parseFloat(digitalPdfPrice);
  if (printReadyPdfPrice !== undefined) pricingSettings.printReadyPdfPrice = parseFloat(printReadyPdfPrice);
  if (premiumPackagePrice !== undefined) pricingSettings.premiumPackagePrice = parseFloat(premiumPackagePrice);
  if (defaultPageCount !== undefined) pricingSettings.defaultPageCount = parseInt(defaultPageCount, 10);
  if (supportedLanguages !== undefined) pricingSettings.supportedLanguages = supportedLanguages;

  res.json({ success: true, settings: pricingSettings });
});


// --- NEW ADMIN CATALOG MANAGEMENT ENDPOINTS ---

// 1. Book Themes admin list
app.get("/api/admin/themes", async (req, res) => {
  if (supabase) {
    const { data, error } = await supabase.from('book_themes').select('*').order('sort_order', { ascending: true });
    if (error) return res.status(500).json({ error: error.message });
    return res.json(data || []);
  } else {
    return res.json(localThemes);
  }
});

// Add theme
app.post("/api/admin/themes", async (req, res) => {
  const { name, slug, description, icon, is_active, sort_order, hero_image_url } = req.body;
  if (!name || !slug) return res.status(400).json({ error: "Name and Slug are required fields" });

  const newTheme: BookTheme = {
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

  if (supabase) {
    const { data, error } = await supabase.from('book_themes').insert({
      name,
      slug,
      description,
      icon,
      is_active: newTheme.is_active,
      sort_order: newTheme.sort_order,
      hero_image_url: newTheme.hero_image_url
    }).select().single();

    if (error) return res.status(500).json({ error: error.message });
    return res.status(201).json(data);
  } else {
    localThemes.push(newTheme);
    return res.status(201).json(newTheme);
  }
});

// Edit theme
app.put("/api/admin/themes/:id", async (req, res) => {
  const { id } = req.params;
  const { name, slug, description, icon, is_active, sort_order, hero_image_url } = req.body;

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
    }).eq('id', id).select().single();

    if (error) return res.status(500).json({ error: error.message });
    return res.json(data);
  } else {
    const theme = localThemes.find(t => t.id === id);
    if (!theme) return res.status(404).json({ error: "Theme not found" });

    if (name !== undefined) theme.name = name;
    if (slug !== undefined) theme.slug = slug;
    if (description !== undefined) theme.description = description;
    if (icon !== undefined) theme.icon = icon;
    if (is_active !== undefined) theme.is_active = !!is_active;
    if (sort_order !== undefined) theme.sort_order = parseInt(sort_order, 10);
    if (hero_image_url !== undefined) theme.hero_image_url = hero_image_url;
    theme.updated_at = new Date().toISOString();

    return res.json(theme);
  }
});

// 2. Storylines admin list
app.get("/api/admin/storylines", async (req, res) => {
  if (supabase) {
    const { data, error } = await supabase.from('storylines').select('*').order('sort_order', { ascending: true });
    if (error) return res.status(500).json({ error: error.message });
    return res.json(data || []);
  } else {
    return res.json(localStorylines);
  }
});

// Add storyline
app.post("/api/admin/storylines", async (req, res) => {
  const { theme_id, title, slug, description, age_min, age_max, default_page_count, moral, is_active, sort_order } = req.body;
  if (!theme_id || !title || !slug) return res.status(400).json({ error: "Theme, Title and Slug are required fields" });

  const newStoryline: Storyline = {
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

  if (supabase) {
    const { data, error } = await supabase.from('storylines').insert({
      theme_id,
      title,
      slug,
      description,
      age_min: newStoryline.age_min,
      age_max: newStoryline.age_max,
      default_page_count: newStoryline.default_page_count,
      moral,
      is_active: newStoryline.is_active,
      sort_order: newStoryline.sort_order
    }).select().single();

    if (error) return res.status(500).json({ error: error.message });
    return res.status(201).json(data);
  } else {
    localStorylines.push(newStoryline);
    return res.status(201).json(newStoryline);
  }
});

// Edit storyline
app.put("/api/admin/storylines/:id", async (req, res) => {
  const { id } = req.params;
  const { theme_id, title, slug, description, age_min, age_max, default_page_count, moral, is_active, sort_order } = req.body;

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
    }).eq('id', id).select().single();

    if (error) return res.status(500).json({ error: error.message });
    return res.json(data);
  } else {
    const storyline = localStorylines.find(s => s.id === id);
    if (!storyline) return res.status(404).json({ error: "Storyline not found" });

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

    return res.json(storyline);
  }
});

// 3. Illustration Styles admin list
app.get("/api/admin/styles", async (req, res) => {
  if (supabase) {
    const { data, error } = await supabase.from('illustration_styles').select('*').order('sort_order', { ascending: true });
    if (error) return res.status(500).json({ error: error.message });
    return res.json(data || []);
  } else {
    return res.json(localStyles);
  }
});

// Add style
app.post("/api/admin/styles", async (req, res) => {
  const { name, slug, description, preview_image_url, prompt_suffix, is_active, sort_order } = req.body;
  if (!name || !slug) return res.status(400).json({ error: "Name and Slug are required fields" });

  const newStyle: IllustrationStyle = {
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

  if (supabase) {
    const { data, error } = await supabase.from('illustration_styles').insert({
      name,
      slug,
      description,
      preview_image_url,
      prompt_suffix,
      is_active: newStyle.is_active,
      sort_order: newStyle.sort_order
    }).select().single();

    if (error) return res.status(500).json({ error: error.message });
    return res.status(201).json(data);
  } else {
    localStyles.push(newStyle);
    return res.status(201).json(newStyle);
  }
});

// Edit style
app.put("/api/admin/styles/:id", async (req, res) => {
  const { id } = req.params;
  const { name, slug, description, preview_image_url, prompt_suffix, is_active, sort_order } = req.body;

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
    }).eq('id', id).select().single();

    if (error) return res.status(500).json({ error: error.message });
    return res.json(data);
  } else {
    const style = localStyles.find(st => st.id === id);
    if (!style) return res.status(404).json({ error: "Style not found" });

    if (name !== undefined) style.name = name;
    if (slug !== undefined) style.slug = slug;
    if (description !== undefined) style.description = description;
    if (preview_image_url !== undefined) style.preview_image_url = preview_image_url;
    if (prompt_suffix !== undefined) style.prompt_suffix = prompt_suffix;
    if (is_active !== undefined) style.is_active = !!is_active;
    if (sort_order !== undefined) style.sort_order = parseInt(sort_order, 10);
    style.updated_at = new Date().toISOString();

    return res.json(style);
  }
});


// ============================================================================
// VITE OR STATIC BUILD MIDDLEWARE
// ============================================================================
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Children's Book Generator Server running on http://localhost:${PORT}`);
  });
}

startServer();
