import { AIProviderInterface, StoryInput, StoryOutput, ImageInput, ImageOutput, CharacterBible } from "./types";

export class OpenAIProvider implements AIProviderInterface {
  async generateStory(input: StoryInput): Promise<StoryOutput> {
    throw new Error("OpenAIProvider is not fully implemented yet. Please configure the default Gemini mode in settings.");
  }

  async generateImagePrompt(input: { storyOutline: any; pageNumber: number }): Promise<string> {
    throw new Error("OpenAIProvider is not fully implemented yet.");
  }

  async generateImage(input: ImageInput): Promise<ImageOutput> {
    throw new Error("OpenAIProvider is not fully implemented yet. Please configure the default Gemini mode in settings.");
  }

  async analyzeChildPhoto(input: { photoUrl: string; childDetails: any }): Promise<CharacterBible> {
    throw new Error("OpenAIProvider is not fully implemented yet.");
  }
}
