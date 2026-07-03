export interface StoryInput {
  childName: string;
  childAge: number;
  childDetails: any;
  storylineTitle: string;
  moral: string;
  themeName: string;
  styleName: string;
  pageCount: number;
  modelName?: string;
}

export interface StoryOutput {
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

export interface CharacterBible {
  description: string;
  appearance: string;
  traits: string[];
}

export interface ImageInput {
  prompt: string;
  styleName: string;
  modelName?: string;
}

export interface ImageOutput {
  imageUrl: string;
}

export interface AIProviderInterface {
  generateStory(input: StoryInput): Promise<StoryOutput>;
  generateImagePrompt(input: { storyOutline: any; pageNumber: number }): Promise<string>;
  generateImage(input: ImageInput): Promise<ImageOutput>;
  analyzeChildPhoto(input: { photoUrl: string; childDetails: any }): Promise<CharacterBible>;
}
