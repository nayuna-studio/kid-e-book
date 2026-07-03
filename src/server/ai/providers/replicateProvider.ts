import { AIProviderInterface, StoryInput, StoryOutput, ImageInput, ImageOutput, CharacterBible } from "./types";

export class ReplicateProvider implements AIProviderInterface {
  async generateStory(input: StoryInput): Promise<StoryOutput> {
    throw new Error("ReplicateProvider does not support story generation. Please configure a valid text provider.");
  }

  async generateImagePrompt(input: { storyOutline: any; pageNumber: number }): Promise<string> {
    throw new Error("ReplicateProvider is not fully implemented yet.");
  }

  async generateImage(input: ImageInput): Promise<ImageOutput> {
    throw new Error("ReplicateProvider is not fully implemented yet. Please configure the default Gemini mode in settings.");
  }

  async analyzeChildPhoto(input: { photoUrl: string; childDetails: any }): Promise<CharacterBible> {
    throw new Error("ReplicateProvider does not support vision analysis.");
  }
}
