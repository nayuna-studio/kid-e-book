-- Supabase SQL Schema for AI Children's Book Generator
-- 
-- ============================================================================
-- IMPORTANT SUPABASE STORAGE SETUP REQUIREMENT:
-- Please create a Storage Bucket named 'child-reference-images' with PUBLIC READ access.
-- This bucket is used to store and serve the reference images uploaded for character visual inspiration.
-- ============================================================================
-- 
-- Enable UUID extension if not already enabled
create extension if not exists "uuid-ossp";

-- 1. CUSTOMERS TABLE
create table if not exists public.customers (
    id uuid primary key default gen_random_uuid(),
    email text unique not null,
    name text,
    metadata jsonb default '{}'::jsonb,
    created_at timestamptz default now() not null,
    updated_at timestamptz default now() not null
);

-- 2. BOOK THEMES TABLE
create table if not exists public.book_themes (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    slug text unique not null,
    description text,
    icon text,
    hero_image_url text,
    is_active boolean default true,
    sort_order int default 0,
    created_at timestamptz default now() not null,
    updated_at timestamptz default now() not null
);

-- 3. STORYLINES TABLE
create table if not exists public.storylines (
    id uuid primary key default gen_random_uuid(),
    theme_id uuid references public.book_themes(id) on delete cascade not null,
    title text not null,
    slug text not null,
    description text,
    age_min int,
    age_max int,
    default_page_count int default 12,
    moral text,
    story_arc jsonb default '{}'::jsonb,
    is_active boolean default true,
    sort_order int default 0,
    created_at timestamptz default now() not null,
    updated_at timestamptz default now() not null,
    unique(theme_id, slug)
);

-- 4. ILLUSTRATION STYLES TABLE
create table if not exists public.illustration_styles (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    slug text unique not null,
    description text,
    preview_image_url text,
    prompt_suffix text,
    is_active boolean default true,
    sort_order int default 0,
    created_at timestamptz default now() not null,
    updated_at timestamptz default now() not null
);

-- 5. BOOKS TABLE
create table if not exists public.books (
    id uuid primary key default gen_random_uuid(),
    public_token text unique not null,
    private_token text unique,
    customer_email text not null,
    child_name text not null,
    child_age integer not null,
    child_details jsonb not null default '{}'::jsonb,
    story_settings jsonb not null default '{}'::jsonb,
    title text,
    dedication text,
    language text not null default 'English',
    status text not null default 'draft_image_uploaded',
    generation_step text,
    error_message text,
    cover_image_url text,
    pdf_url text,
    child_reference_image_url text,
    child_reference_image_path text,
    theme_id uuid references public.book_themes(id) on delete set null,
    storyline_id uuid references public.storylines(id) on delete set null,
    illustration_style_id uuid references public.illustration_styles(id) on delete set null,
    created_at timestamptz default now() not null,
    updated_at timestamptz default now() not null
);

-- 6. BOOK PAGES TABLE
create table if not exists public.book_pages (
    id uuid primary key default gen_random_uuid(),
    book_id uuid references public.books(id) on delete cascade not null,
    page_number integer not null,
    page_text text not null,
    image_prompt text not null,
    image_url text,
    status text not null default 'pending',
    created_at timestamptz default now() not null,
    updated_at timestamptz default now() not null,
    unique (book_id, page_number)
);

-- 7. ORDERS TABLE
create table if not exists public.orders (
    id uuid primary key default gen_random_uuid(),
    book_id uuid references public.books(id) on delete set null,
    customer_email text not null,
    stripe_session_id text,
    stripe_payment_intent_id text,
    product_type text not null, -- 'digital_pdf', 'print_ready_pdf', 'premium_package'
    amount_cents integer not null,
    currency text not null default 'usd',
    payment_status text not null default 'pending', -- 'pending', 'paid', 'failed'
    created_at timestamptz default now() not null
);

-- 8. GENERATION JOBS TABLE
create table if not exists public.generation_jobs (
    id uuid primary key default gen_random_uuid(),
    book_id uuid references public.books(id) on delete cascade not null,
    job_type text not null, -- 'story_outline', 'character_bible', 'page_writing', 'image_prompt', 'cover_prompt', 'image_generation'
    status text not null default 'pending', -- 'pending', 'running', 'completed', 'failed'
    input_payload jsonb default '{}'::jsonb,
    output_payload jsonb default '{}'::jsonb,
    error_message text,
    created_at timestamptz default now() not null,
    updated_at timestamptz default now() not null
);

-- 9. PROMPT TEMPLATES TABLE
create table if not exists public.prompt_templates (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    type text not null, -- 'story_outline', 'page_writing', 'character_bible', 'image_prompt', 'cover_prompt'
    content text not null,
    version integer not null default 1,
    is_active boolean not null default true,
    created_at timestamptz default now() not null,
    updated_at timestamptz default now() not null
);

-- 10. BOOK CREATION STEPS TABLE
create table if not exists public.book_creation_steps (
    id uuid primary key default gen_random_uuid(),
    book_id uuid references public.books(id) on delete cascade not null,
    step_key text not null,
    step_data jsonb default '{}'::jsonb,
    completed_at timestamptz,
    created_at timestamptz default now() not null
);

-- Enable Row Level Security (RLS) on all tables for security
alter table public.customers enable row level security;
alter table public.books enable row level security;
alter table public.book_pages enable row level security;
alter table public.orders enable row level security;
alter table public.generation_jobs enable row level security;
alter table public.prompt_templates enable row level security;
alter table public.book_themes enable row level security;
alter table public.storylines enable row level security;
alter table public.illustration_styles enable row level security;
alter table public.book_creation_steps enable row level security;

-- Setup public client read policies
create policy "Allow public read-only of books" on public.books for select using (true);
create policy "Allow public creation of books" on public.books for insert with check (true);
create policy "Allow public update of books" on public.books for update using (true);

create policy "Allow public read-only of pages" on public.book_pages for select using (true);
create policy "Allow public insert/update of pages" on public.book_pages for insert with check (true);
create policy "Allow public update of pages" on public.book_pages for update using (true);

create policy "Allow public read-only of themes" on public.book_themes for select using (true);
create policy "Allow public read-only of storylines" on public.storylines for select using (true);
create policy "Allow public read-only of styles" on public.illustration_styles for select using (true);
create policy "Allow public read-only of steps" on public.book_creation_steps for select using (true);

-- Insert seed prompt templates for Gemini AI Generation
insert into public.prompt_templates (id, name, type, content, version, is_active)
values 
('10000000-0000-0000-0000-000000000001', 'Story Outline Prompt', 'story_outline', 'Write a personalized children''s story book outline for a child named {{child_name}}, aged {{child_age}}. Theme: {{theme}}, Storyline: {{storyline_title}}, Moral Lesson: {{moral}}, Pages: {{page_count}}. Character features: {{child_details}}. Language: {{language}}. Output exactly in JSON format containing "title", "summary", "characterBible" (object with "description", "appearance", "traits"), and "pages" (array of objects with "pageNumber", "text", "illustrationPrompt"). Ensure visual consistency.', 1, true),
('10000000-0000-0000-0000-000000000002', 'Character Bible Prompt', 'character_bible', 'Create a visual character bible for {{child_name}} with details: {{child_details}} to maintain illustration consistency.', 1, true);

-- SEED BOOK THEMES (9 themes)
insert into public.book_themes (id, name, slug, description, icon, is_active, sort_order)
values
('a1111111-1111-1111-1111-111111111111', 'Adventure', 'adventure', 'Embark on a thrilling journey of discovery and exploration', '🎒', true, 1),
('a1111111-1111-1111-1111-222222222222', 'Bedtime', 'bedtime', 'Gentle, calming tales to ease into wonderful sweet dreams', '🌙', true, 2),
('a1111111-1111-1111-1111-333333333333', 'Animals', 'animals', 'Fun adventures alongside cute and wise animal companions', '🐾', true, 3),
('a1111111-1111-1111-1111-444444444444', 'Space', 'space', 'Blast off beyond the stars on an astronomical voyage', '🚀', true, 4),
('a1111111-1111-1111-1111-555555555555', 'Dinosaurs', 'dinosaurs', 'Travel back in time to the prehistoric world of gentle giants', '🦕', true, 5),
('a1111111-1111-1111-1111-666666666666', 'Ocean', 'ocean', 'Dive deep under the sea to meet spectacular marine friends', '🐙', true, 6),
('a1111111-1111-1111-1111-777777777777', 'Jungle', 'jungle', 'Explore the lush wild forest full of hidden secrets', '🌴', true, 7),
('a1111111-1111-1111-1111-888888888888', 'Friendship', 'friendship', 'Warm stories about sharing, caring, and loving your peers', '🤝', true, 8),
('a1111111-1111-1111-1111-999999999999', 'Learning', 'learning', 'Whimsical lessons on numbers, letters, shapes and growth', '🧠', true, 9);

-- SEED STORYLINES (3 per theme = 27 storylines)
insert into public.storylines (theme_id, title, slug, description, age_min, age_max, default_page_count, moral, is_active, sort_order)
values
-- Adventure
('a1111111-1111-1111-1111-111111111111', 'The Lost Key of El Dorado', 'lost-key', 'A golden key is found in the backyard, opening a secret doorway to a magical golden city.', 4, 8, 8, 'True treasures are the friends we make along the way', true, 1),
('a1111111-1111-1111-1111-111111111111', 'The Secret of the Whispering Wind', 'whispering-wind', 'A gentle wind whispers a riddle that guides our brave hero across a mountain of wishes.', 5, 9, 8, 'Listening carefully helps solve the biggest problems', true, 2),
('a1111111-1111-1111-1111-111111111111', 'The Map of Captain Kids', 'captain-kids-map', 'Finding an old dusty map signed by Captain Kids leading to a treasure chest of kindness.', 4, 7, 8, 'Sharing is the ultimate pirate victory', true, 3),

-- Bedtime
('a1111111-1111-1111-1111-222222222222', 'The Sleepy Little Star', 'sleepy-star', 'A baby star in the night sky is too tired to shine and needs a cosmic lullaby to rest.', 2, 5, 8, 'Resting gives you the strength to shine bright tomorrow', true, 1),
('a1111111-1111-1111-1111-222222222222', 'The Pillow Castle Kingdom', 'pillow-castle', 'A cozy fort made of blankets and pillows transforms into a peaceful dreamland castle.', 3, 6, 8, 'Your imagination is the safest place to explore', true, 2),
('a1111111-1111-1111-1111-222222222222', 'The Night the Moon Whispered', 'moon-whisper', 'The wise moon tells a calming story to all the sleeping forest creatures.', 2, 6, 8, 'The night is a warm blanket protecting your dreams', true, 3),

-- Animals
('a1111111-1111-1111-1111-333333333333', 'The Squirrel''s Big Winter Nut Hunt', 'squirrel-hunt', 'Barnaby the squirrel loses his golden acorn and enlists help from friendly woodland critters.', 3, 7, 8, 'Working together makes hard work feel like play', true, 1),
('a1111111-1111-1111-1111-333333333333', 'The Puppy Who Wanted to Fly', 'flying-puppy', 'A little puppy with big dreams tries to soar with butterflies and learns his own special talents.', 4, 8, 8, 'Embrace who you are, for you have unique gifts', true, 2),
('a1111111-1111-1111-1111-333333333333', 'The Clever Owl''s Great Riddle', 'owl-riddle', 'Professor Hoot poses a riddle to the young forest animals, showing that curiosity is key.', 4, 8, 8, 'Seeking knowledge and asking questions leads to wisdom', true, 3),

-- Space
('a1111111-1111-1111-1111-444444444444', 'The Great Comet Chase', 'comet-chase', 'Zooming on a starlight surfboard to return a tiny runaway comet back to its mother constellation.', 5, 9, 8, 'Even small runs can lead to great astronomical reunions', true, 1),
('a1111111-1111-1111-1111-444444444444', 'The Birthday Party on Mars', 'mars-birthday', 'An invitation from a friendly alien named Pip leads to a zero-gravity party with floating balloons.', 4, 8, 8, 'Kindness has no gravity—it touches everyone in the universe', true, 2),
('a1111111-1111-1111-1111-444444444444', 'The Day Gravity Floated Away', 'floating-gravity', 'A mechanical glitch makes everything float, turning the spaceship into a giant playpen.', 5, 9, 8, 'When things go upside down, stay calm and find a fun way back', true, 3),

-- Dinosaurs
('a1111111-1111-1111-1111-555555555555', 'The Friendly T-Rex Who Loved Flowers', 'flower-trex', 'Barnaby the T-Rex has tiny arms but a big heart, wishing to plant the largest garden in the valley.', 3, 6, 8, 'Gentleness is far stronger than any roaring force', true, 1),
('a1111111-1111-1111-1111-555555555555', 'The Triceratops'' Lost Ball', 'lost-ball', 'Searching the prehistoric jungle for a bouncy lava stone with help from a flying Pterodactyl.', 3, 7, 8, 'A friend in need is a friend indeed', true, 2),
('a1111111-1111-1111-1111-555555555555', 'The Great Prehistoric Hide-and-Seek', 'dino-hide-seek', 'A massive game of hide-and-seek among the giant ferns and active bubble geysers.', 4, 7, 8, 'No one should be left out of the game', true, 3),

-- Ocean
('a1111111-1111-1111-1111-666666666666', 'The Mermaid''s Shiny Pearl', 'mermaid-pearl', 'A shiny pearl rolls into a deep coral trench, prompting a sea-life search party.', 4, 8, 8, 'The most beautiful gifts are those we give to make others smile', true, 1),
('a1111111-1111-1111-1111-666666666666', 'The Brave Little Submarine', 'brave-submarine', 'Barnaby the yellow submarine explores a dark canyon to help a lost baby dolphin find its family.', 4, 8, 8, 'A brave heart can light up the deepest oceans', true, 2),
('a1111111-1111-1111-1111-666666666666', 'The Whale Who Sang Lullabies', 'whale-lullaby', 'A massive whale''s song calms a choppy ocean, teaching ocean dwellers the power of voice.', 3, 7, 8, 'A soothing word or song can calm any stormy day', true, 3),

-- Jungle
('a1111111-1111-1111-1111-777777777777', 'The Monkey''s Lost Banana Feast', 'monkey-feast', 'Momo the monkey loses his pile of bananas and learns about forest teamwork and honesty.', 3, 6, 8, 'Honesty is the sweetest fruit of all', true, 1),
('a1111111-1111-1111-1111-777777777777', 'The Friendly Tiger''s Soft Roar', 'soft-roar', 'Toby the tiger wants to play but his loud roar scares others, so he practices a gentle whisper.', 3, 7, 8, 'A soft voice can build the warmest bridges', true, 2),
('a1111111-1111-1111-1111-777777777777', 'The Parrot Who Forgot How to Sing', 'singing-parrot', 'Penny the parrot gets a cold and discovers other beautiful ways to communicate with jungle friends.', 4, 8, 8, 'Even when our usual strengths fade, we find new ways to connect', true, 3),

-- Friendship
('a1111111-1111-1111-1111-888888888888', 'The Two Bears and the Honey Jar', 'bears-honey', 'Bruno and Bella find a delicious jar of sweet clover honey and decide how to divide it fairly.', 3, 7, 8, 'Sharing a treat makes it taste twice as sweet', true, 1),
('a1111111-1111-1111-1111-888888888888', 'The Hedgehog Who Needed a Hug', 'hedgehog-hug', 'Hamilton the prickly hedgehog is lonely until he meets a clever turtle in a thick armor shell.', 3, 6, 8, 'Everyone deserves warmth, no matter how prickly they seem', true, 2),
('a1111111-1111-1111-1111-888888888888', 'The Special Rainbow Bridge', 'rainbow-bridge', 'Two forest villages on opposite sides of a creek build a colorful bridge of cooperation.', 4, 8, 8, 'We can build beautiful bridges when we work hand-in-hand', true, 3),

-- Learning
('a1111111-1111-1111-1111-999999999999', 'The Day Numbers Disappeared', 'lost-numbers', 'Numbers from 1 to 10 run away from school, causing silly problems that require a counting quest.', 3, 6, 8, 'Every small number has a massive part to play in our world', true, 1),
('a1111111-1111-1111-1111-999999999999', 'The Great ABC Adventure', 'abc-adventure', 'Chasing alphabet letters across a sky of puffy clouds to write the child''s own name.', 3, 6, 8, 'Words are magic keys that unlock endless universes', true, 2),
('a1111111-1111-1111-1111-999999999999', 'The Shape Castle Puzzle', 'shape-castle', 'Placing circles, triangles, and squares to rebuild the gateway of the King''s geometry castle.', 4, 7, 8, 'Every unique shape fits perfectly to complete the grand design', true, 3);

-- SEED ILLUSTRATION STYLES (5 styles)
insert into public.illustration_styles (id, name, slug, description, preview_image_url, prompt_suffix, is_active, sort_order)
values
('c1111111-1111-1111-1111-111111111111', 'Watercolor Storybook', 'watercolor', 'Soft colors, whimsical hand-drawn pencil details, and warm textures', 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?q=80&w=300&auto=format&fit=crop', 'watercolor children storybook style, soft dreamy wash, hand-drawn colored pencil textures, bright warm magical lighting, detailed background, child-friendly, safe, masterwork', true, 1),
('c1111111-1111-1111-1111-222222222222', 'Soft Pastel', 'soft-pastel', 'Velvety textures, smooth transitions, and a cozy vintage storybook aesthetic', 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?q=80&w=300&auto=format&fit=crop', 'soft chalk pastel children illustration style, textured smudges, rich gentle colors, cozy warm atmosphere, beautiful lighting, safe for children', true, 2),
('c1111111-1111-1111-1111-333333333333', '3D Cartoon', '3d-cartoon', 'Vibrant, polished 3D characters resembling modern CGI animation studios', 'https://images.unsplash.com/photo-1620428268482-cf1851a36764?q=80&w=300&auto=format&fit=crop', 'cute 3d CGI cartoon style, clay render, smooth surfaces, big friendly eyes, polished 3D animated storybook style, high-fidelity modeling, vibrant playful colors, child safe', true, 3),
('c1111111-1111-1111-1111-444444444444', 'Classic Painted Storybook', 'classic-painted', 'Rich acrylic or oil brushstrokes with elegant details and depth', 'https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=300&auto=format&fit=crop', 'classical oil painting children storybook illustration, rich physical texture, beautiful light and shadow, fairy tale depth, fine brushwork, warm golden hour, wholesome', true, 4),
('c1111111-1111-1111-1111-555555555555', 'Paper Cutout', 'paper-cutout', 'Layered textures, soft shadows, and a playful hand-crafted physical dimension', 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=300&auto=format&fit=crop', 'layered papercraft cutout children storybook style, physically layered textured cardstock, drop shadows, hand-crafted paper art, whimsical dioramas, vibrant playful lighting', true, 5);
