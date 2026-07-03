export interface ChildDetails {
  pronouns: string;
  hairColor: string;
  skinTone: string;
  eyeColor: string;
  favoriteColor: string;
  traits: string[];
  photoPlaceholder?: boolean;
  character_bible?: {
    description: string;
    appearance: string;
    traits: string[];
  };
}

export interface StorySettings {
  language: string;
  theme: string;
  tone: string;
  moral: string;
  pageCount: number;
  readingAgeLevel: string;
  style: string;
  coverTitle: string;
  parentEmail: string;
  secondaryCharacter?: string;
}

export interface Book {
  id: string;
  public_token: string;
  private_token?: string;
  customer_email: string;
  child_name: string;
  child_age: number;
  child_details: ChildDetails;
  story_settings: StorySettings;
  title: string;
  dedication: string;
  language: string;
  status: 
    | 'draft_image_uploaded' 
    | 'draft_theme_selected' 
    | 'draft_storyline_selected' 
    | 'draft_child_details_completed' 
    | 'draft_style_selected' 
    | 'generating_character' 
    | 'generating_story' 
    | 'generating_prompts' 
    | 'generating_images' 
    | 'ready' 
    | 'failed';
  generation_step?: string;
  error_message?: string;
  cover_image_url: string;
  pdf_url?: string;
  child_reference_image_url?: string;
  child_reference_image_path?: string;
  theme_id?: string;
  storyline_id?: string;
  illustration_style_id?: string;
  created_at: string;
  updated_at: string;
}

export interface BookTheme {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  hero_image_url?: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Storyline {
  id: string;
  theme_id: string;
  title: string;
  slug: string;
  description: string;
  age_min: number;
  age_max: number;
  default_page_count: number;
  moral: string;
  story_arc: any;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface IllustrationStyle {
  id: string;
  name: string;
  slug: string;
  description: string;
  preview_image_url?: string;
  prompt_suffix: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface BookCreationStep {
  id: string;
  book_id: string;
  step_key: string;
  step_data: any;
  completed_at?: string;
  created_at: string;
}

export interface BookPage {
  id: string;
  book_id: string;
  page_number: number;
  page_text: string;
  image_prompt: string;
  image_url: string;
  status: 'pending' | 'generating' | 'completed' | 'failed';
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  book_id: string;
  customer_email: string;
  stripe_session_id?: string;
  stripe_payment_intent_id?: string;
  product_type: 'digital_pdf' | 'print_ready_pdf' | 'premium_package';
  amount_cents: number;
  currency: string;
  payment_status: 'pending' | 'paid' | 'failed';
  created_at: string;
}

export interface GenerationJob {
  id: string;
  book_id: string;
  job_type: 'story_outline' | 'character_bible' | 'page_writing' | 'image_prompt' | 'cover_prompt' | 'image_generation';
  status: 'pending' | 'running' | 'completed' | 'failed';
  input_payload: any;
  output_payload: any;
  error_message?: string;
  created_at: string;
  updated_at: string;
}

export interface PromptTemplate {
  id: string;
  name: string;
  type: 'story_outline' | 'page_writing' | 'character_bible' | 'image_prompt' | 'cover_prompt';
  content: string;
  version: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  email: string;
  name?: string;
  metadata?: any;
  created_at: string;
  updated_at: string;
}

export interface StoryOutlineResponse {
  title: string;
  summary: string;
  characterBible: {
    description: string;
    appearance: string;
    traits: string[];
  };
  pages: {
    pageNumber: number;
    text: string;
    illustrationPrompt: string;
  }[];
}

export interface AIProvider {
  id: string;
  name: string;
  slug: string;
  provider_type: string;
  is_active: boolean;
  supports_story: boolean;
  supports_images: boolean;
  supports_vision: boolean;
  default_story_model?: string;
  default_image_model?: string;
  default_vision_model?: string;
  api_key_env_name?: string;
  settings?: any;
  created_at: string;
  updated_at: string;
}

export interface AIMode {
  id: string;
  name: string;
  slug: string;
  description?: string;
  story_provider_id?: string;
  image_provider_id?: string;
  vision_provider_id?: string;
  story_model?: string;
  image_model?: string;
  vision_model?: string;
  is_active: boolean;
  is_default: boolean;
  created_at: string;
  updated_at: string;
  // Enriched fields for join query display:
  story_provider?: AIProvider;
  image_provider?: AIProvider;
  vision_provider?: AIProvider;
}
