import { AIProviderInterface, StoryInput, StoryOutput, ImageInput, ImageOutput, CharacterBible } from "./types";

export class ComfyUIProvider implements AIProviderInterface {
  async generateStory(input: StoryInput): Promise<StoryOutput> {
    throw new Error("Local ComfyUI does not support story generation. Please configure a valid text provider.");
  }

  async generateImagePrompt(input: { storyOutline: any; pageNumber: number }): Promise<string> {
    throw new Error("ComfyUIProvider is not fully implemented yet.");
  }

  async generateImage(input: ImageInput): Promise<ImageOutput> {
    throw new Error("Local ComfyUI is not fully configured. Please configure the default Gemini mode in settings.");
  }

  async analyzeChildPhoto(input: { photoUrl: string; childDetails: any }): Promise<CharacterBible> {
    throw new Error("ComfyUIProvider does not support vision analysis.");
  }
}
