-- Migration 003: AI Provider Settings and AI Mode Tables

-- 1. Create ai_providers table
create table if not exists public.ai_providers (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    slug text unique not null,
    provider_type text not null,
    is_active boolean default true,
    supports_story boolean default false,
    supports_images boolean default false,
    supports_vision boolean default false,
    default_story_model text,
    default_image_model text,
    default_vision_model text,
    api_key_env_name text,
    settings jsonb default '{}'::jsonb,
    created_at timestamptz default now() not null,
    updated_at timestamptz default now() not null
);

-- 2. Create ai_modes table
create table if not exists public.ai_modes (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    slug text unique not null,
    description text,
    story_provider_id uuid references public.ai_providers(id) on delete set null,
    image_provider_id uuid references public.ai_providers(id) on delete set null,
    vision_provider_id uuid references public.ai_providers(id) on delete set null,
    story_model text,
    image_model text,
    vision_model text,
    is_active boolean default true,
    is_default boolean default false,
    created_at timestamptz default now() not null,
    updated_at timestamptz default now() not null
);

-- 3. Enable RLS
alter table public.ai_providers enable row level security;
alter table public.ai_modes enable row level security;

-- 4. Enable public read-only access (for client references or checking options)
create policy "Allow public read-only of ai_providers" on public.ai_providers for select using (true);
create policy "Allow public read-only of ai_modes" on public.ai_modes for select using (true);

-- 5. Setup write access (bypass RLS for service role, and keep things highly editable in dev)
create policy "Allow public modification of ai_providers" on public.ai_providers for all using (true) with check (true);
create policy "Allow public modification of ai_modes" on public.ai_modes for all using (true) with check (true);

-- 6. Seed AI Providers
insert into public.ai_providers (id, name, slug, provider_type, is_active, supports_story, supports_images, supports_vision, default_story_model, default_image_model, default_vision_model, api_key_env_name)
values
('11111111-1111-1111-1111-111111111111', 'Gemini', 'gemini', 'gemini', true, true, true, true, 'gemini-3.5-flash', 'gemini-3.1-flash-lite-image', 'gemini-3.5-flash', 'GEMINI_API_KEY'),
('22222222-2222-2222-2222-222222222222', 'OpenAI', 'openai', 'openai', false, true, true, true, 'gpt-4o-mini', 'dall-e-3', 'gpt-4o', 'OPENAI_API_KEY'),
('33333333-3333-3333-3333-333333333333', 'Replicate', 'replicate', 'replicate', false, false, true, false, null, 'stability-ai/sdxl', null, 'REPLICATE_API_TOKEN'),
('44444444-4444-4444-4444-444444444444', 'Stability', 'stability', 'stability', false, false, true, false, null, 'stable-diffusion-xl-1024-v1-0', null, 'STABILITY_API_KEY'),
('55555555-5555-5555-5555-555555555555', 'Local Ollama', 'ollama', 'ollama', false, true, false, false, 'llama3', null, null, ''),
('66666666-6666-6666-6666-666666666666', 'Local ComfyUI', 'comfyui', 'comfyui', false, false, true, false, null, 'custom-workflow', null, '')
on conflict (slug) do update set
    name = excluded.name,
    provider_type = excluded.provider_type,
    is_active = excluded.is_active,
    supports_story = excluded.supports_story,
    supports_images = excluded.supports_images,
    supports_vision = excluded.supports_vision,
    default_story_model = excluded.default_story_model,
    default_image_model = excluded.default_image_model,
    default_vision_model = excluded.default_vision_model,
    api_key_env_name = excluded.api_key_env_name;

-- 7. Seed AI Modes
insert into public.ai_modes (id, name, slug, description, story_provider_id, image_provider_id, vision_provider_id, story_model, image_model, vision_model, is_active, is_default)
values
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  'Gemini Full Mode',
  'gemini-full',
  'All steps run with standard Gemini models (Gemini Flash & Gemini Flash Image).',
  '11111111-1111-1111-1111-111111111111',
  '11111111-1111-1111-1111-111111111111',
  '11111111-1111-1111-1111-111111111111',
  'gemini-3.5-flash',
  'gemini-3.1-flash-lite-image',
  'gemini-3.5-flash',
  true,
  true
),
(
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  'Cheap Text + Image API Mode',
  'cheap-text-image',
  'Cost-effective generation using Gemini Lite/Flash-Lite and Gemini Image model.',
  '11111111-1111-1111-1111-111111111111',
  '11111111-1111-1111-1111-111111111111',
  '11111111-1111-1111-1111-111111111111',
  'gemini-3.1-flash-lite',
  'gemini-3.1-flash-lite-image',
  'gemini-3.1-flash-lite',
  true,
  false
),
(
  'cccccccc-cccc-cccc-cccc-cccccccccccc',
  'Local Text + Cloud Images',
  'local-text-cloud-images',
  'Use local Ollama for the storyline and cloud services (Gemini or Replicate) for illustration.',
  '55555555-5555-5555-5555-555555555555',
  '11111111-1111-1111-1111-111111111111',
  '11111111-1111-1111-1111-111111111111',
  'llama3',
  'gemini-3.1-flash-lite-image',
  'gemini-3.5-flash',
  true,
  false
),
(
  'dddddddd-dddd-dddd-dddd-dddddddddddd',
  'Local Full Mode',
  'local-full',
  'Completely local setup running Ollama for text and ComfyUI for image generation.',
  '55555555-5555-5555-5555-555555555555',
  '66666666-6666-6666-6666-666666666666',
  '11111111-1111-1111-1111-111111111111',
  'llama3',
  'custom-workflow',
  'gemini-3.5-flash',
  true,
  false
)
on conflict (slug) do update set
    name = excluded.name,
    description = excluded.description,
    story_provider_id = excluded.story_provider_id,
    image_provider_id = excluded.image_provider_id,
    vision_provider_id = excluded.vision_provider_id,
    story_model = excluded.story_model,
    image_model = excluded.image_model,
    vision_model = excluded.vision_model,
    is_active = excluded.is_active,
    is_default = excluded.is_default;
