import { AIProviderInterface, StoryInput, StoryOutput, ImageInput, ImageOutput, CharacterBible } from "./types";

export class StabilityProvider implements AIProviderInterface {
  async generateStory(input: StoryInput): Promise<StoryOutput> {
    throw new Error("StabilityProvider does not support story generation. Please configure a valid text provider.");
  }

  async generateImagePrompt(input: { storyOutline: any; pageNumber: number }): Promise<string> {
    throw new Error("StabilityProvider is not fully implemented yet.");
  }

  async generateImage(input: ImageInput): Promise<ImageOutput> {
    throw new Error("StabilityProvider is not fully implemented yet. Please configure the default Gemini mode in settings.");
  }

  async analyzeChildPhoto(input: { photoUrl: string; childDetails: any }): Promise<CharacterBible> {
    throw new Error("StabilityProvider does not support vision analysis.");
  }
}
