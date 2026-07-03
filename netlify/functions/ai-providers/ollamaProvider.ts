import { AIProviderInterface, StoryInput, StoryOutput, ImageInput, ImageOutput, CharacterBible } from "./types";

export class OllamaProvider implements AIProviderInterface {
  async generateStory(input: StoryInput): Promise<StoryOutput> {
    throw new Error("Local Ollama is not fully configured. Please configure the default Gemini mode in settings.");
  }

  async generateImagePrompt(input: { storyOutline: any; pageNumber: number }): Promise<string> {
    throw new Error("OllamaProvider is not fully implemented yet.");
  }

  async generateImage(input: ImageInput): Promise<ImageOutput> {
    throw new Error("OllamaProvider does not support image generation. Please configure a valid image provider.");
  }

  async analyzeChildPhoto(input: { photoUrl: string; childDetails: any }): Promise<CharacterBible> {
    throw new Error("OllamaProvider is not fully implemented yet.");
  }
}
