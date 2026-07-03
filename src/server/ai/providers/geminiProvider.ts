import { GoogleGenAI } from "@google/genai";
import { AIProviderInterface, StoryInput, StoryOutput, ImageInput, ImageOutput, CharacterBible } from "./types";

export class GeminiProvider implements AIProviderInterface {
  private ai: GoogleGenAI | null = null;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      this.ai = new GoogleGenAI({ 
        apiKey, 
        httpOptions: {
          headers: { 'User-Agent': 'aistudio-build-netlify' }
        }
      });
    }
  }

  async generateStory(input: StoryInput): Promise<StoryOutput> {
    const model = input.modelName || "gemini-3.5-flash";
    const prompt = `You are a professional children's book author. Write a personalized children's book outline for a child named ${input.childName}, age ${input.childAge}.
Their characteristics are:
- Pronouns: ${input.childDetails?.pronouns || 'they/them'}
- Hair: ${input.childDetails?.hairColor || 'brown'}
- Skin Tone: ${input.childDetails?.skinTone || 'light'}
- Eye Color: ${input.childDetails?.eyeColor || 'brown'}
- Favorite Color: ${input.childDetails?.favoriteColor || 'blue'}
- Personality Traits: ${(input.childDetails?.traits || []).join(", ")}

Story Parameters:
- Theme Category: ${input.themeName}
- Specific Storyline Core Arc: ${input.storylineTitle}
- Main Moral/Lesson: ${input.moral}
- Page Count: ${input.pageCount} (Generate exactly ${input.pageCount} pages)
- Art Style: ${input.styleName}

You MUST return a JSON object exactly matching this schema:
{
  "title": "Title of the Book",
  "summary": "Short 2-sentence summary of the story",
  "characterBible": {
    "description": "2-sentence character description emphasizing consistent physical appearance and apparel matching their favorite color.",
    "appearance": "Key list of visual tags (e.g. brown curly hair, green eyes, wearing a ${input.childDetails?.favoriteColor || 'blue'} jacket)",
    "traits": ["trait1", "trait2"]
  },
  "pages": [
    {
      "pageNumber": 1,
      "text": "The readable story text for page 1 (approx 25-45 words suitable for reading level)",
      "illustrationPrompt": "A highly detailed illustration prompt for this page in the style of ${input.styleName}. Always mention the child's specific physical features (curly brown hair, green eyes) and clothes in their favorite color ${input.childDetails?.favoriteColor || 'blue'} to maintain character consistency. Do not mention copyrighted characters, studios, or brands."
    }
  ]
}`;

    if (this.ai) {
      try {
        console.log(`[GeminiProvider] Querying ${model} for book outline of ${input.childName}`);
        const response = await this.ai.models.generateContent({
          model: model,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            temperature: 0.9,
          }
        });

        const responseText = response.text || "";
        const cleanedJson = responseText.trim().replace(/^```json/, "").replace(/```$/, "").trim();
        return JSON.parse(cleanedJson) as StoryOutput;
      } catch (err) {
        console.error("[GeminiProvider] Story Outline Generation failed, falling back to mock:", err);
      }
    }

    // Fallback:
    return this.getMockStoryOutline(input);
  }

  async generateImagePrompt(input: { storyOutline: any; pageNumber: number }): Promise<string> {
    const page = input.storyOutline?.pages?.find((p: any) => p.pageNumber === input.pageNumber);
    return page?.illustrationPrompt || "A cute scene from a children's storybook";
  }

  async generateImage(input: ImageInput): Promise<ImageOutput> {
    const model = input.modelName || 'gemini-3.1-flash-lite-image';
    if (this.ai) {
      try {
        console.log(`[GeminiProvider] Generating image using ${model} for: "${input.prompt.substring(0, 60)}..."`);
        const response = await this.ai.models.generateContent({
          model: model,
          contents: {
            parts: [{ text: `${input.prompt}. Beautiful kids storybook, safe content, clean, artistic, ${input.styleName} theme.` }],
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
              return { imageUrl: `data:image/png;base64,${base64Data}` };
            }
          }
        }
      } catch (err) {
        console.error("[GeminiProvider] Image generation failed:", err);
      }
    }

    // Fallback Unsplash image
    const themedImages = [
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=600&auto=format&fit=crop", 
      "https://images.unsplash.com/photo-1500627869374-13cd993b1115?q=80&w=600&auto=format&fit=crop", 
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=600&auto=format&fit=crop", 
      "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=600&auto=format&fit=crop", 
      "https://images.unsplash.com/photo-1433162653888-a571db5cccc6?q=80&w=600&auto=format&fit=crop"
    ];
    return { imageUrl: themedImages[Math.floor(Math.random() * themedImages.length)] };
  }

  async analyzeChildPhoto(input: { photoUrl: string; childDetails: any }): Promise<CharacterBible> {
    if (this.ai) {
      try {
        let base64Data = "";
        let mimeType = "image/jpeg";
        
        if (input.photoUrl.startsWith("data:")) {
          const parts = input.photoUrl.split(",");
          base64Data = parts[1];
          const match = parts[0].match(/:(.*?);/);
          if (match) mimeType = match[1];
        } else {
          const res = await fetch(input.photoUrl);
          const buffer = await res.arrayBuffer();
          base64Data = Buffer.from(buffer).toString("base64");
          const contentType = res.headers.get("content-type");
          if (contentType) mimeType = contentType;
        }

        const response = await this.ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType,
                  data: base64Data
                }
              },
              {
                text: "Analyze this child photo and return a character bible for a kids storybook. We must focus on hair color, eye color, skin tone, clothing color, and facial traits to ensure consistency. Please return JSON matching: { \"description\": \"\", \"appearance\": \"\", \"traits\": [] }"
              }
            ]
          },
          config: {
            responseMimeType: "application/json"
          }
        });

        const text = response.text || "";
        const cleanedJson = text.trim().replace(/^```json/, "").replace(/```$/, "").trim();
        const parsed = JSON.parse(cleanedJson);
        return {
          description: parsed.description || "",
          appearance: parsed.appearance || "",
          traits: parsed.traits || []
        };
      } catch (err) {
        console.error("[GeminiProvider] analyzeChildPhoto failed, falling back:", err);
      }
    }

    return {
      description: `${input.childDetails?.name || "The child"} is a happy child with cute features and a warm smile, ready for an adventure!`,
      appearance: `${input.childDetails?.hairColor || "brown"} hair, ${input.childDetails?.eyeColor || "brown"} eyes`,
      traits: input.childDetails?.traits || ["curious", "brave"]
    };
  }

  private getMockStoryOutline(input: StoryInput): StoryOutput {
    const pages = [];
    const favoriteColor = input.childDetails?.favoriteColor || "Blue";
    const traitsList = input.childDetails?.traits && input.childDetails.traits.length > 0 ? input.childDetails.traits : ["curious", "fun-loving"];
    
    for (let i = 1; i <= input.pageCount; i++) {
      let text = "";
      let illustrationPrompt = "";

      if (i === 1) {
        text = `Meet ${input.childName}, a vibrant ${input.childAge}-year-old child who loved the color ${favoriteColor}. With ${input.childDetails?.hairColor?.toLowerCase() || 'brown'} hair and bright ${input.childDetails?.eyeColor?.toLowerCase() || 'brown'} eyes, ${input.childName} was known by everyone in town for being incredibly ${traitsList[0].toLowerCase()}!`;
        illustrationPrompt = `${input.styleName} style children book illustration of ${input.childName}, a ${input.childAge}-year-old child with ${input.childDetails?.hairColor?.toLowerCase() || 'brown'} hair and ${input.childDetails?.eyeColor?.toLowerCase() || 'brown'} eyes, wearing a ${favoriteColor} shirt, sitting happily in a bedroom full of toys.`;
      } else if (i === input.pageCount) {
        text = `As the stars came out, ${input.childName} smiled, knowing that ${input.moral.toLowerCase()}. It had been the most magical adventure ever, and ${input.childName} fell fast asleep, dreaming of the next big journey!`;
        illustrationPrompt = `${input.styleName} style children book illustration of ${input.childName} fast asleep in bed wearing cozy ${favoriteColor} pajamas, with a magical starry night visible outside the window and a gentle teddy bear beside them.`;
      } else if (i === 2) {
        text = `One sunny afternoon, while exploring the setting of ${input.themeName}, ${input.childName} discovered a magical pathway. It sparkled with a soft ${favoriteColor} light. 'Wow!' ${input.childName} whispered, taking a brave step forward.`;
        illustrationPrompt = `${input.styleName} style children book illustration of ${input.childName} on a sparkling path glowing with bright ${favoriteColor} sparkles, surrounded by giant beautiful trees.`;
      } else {
        text = `Deep inside this ${input.themeName} adventure, ${input.childName} had to use some real ${traitsList[0].toLowerCase()} skills to find the way. Step-by-step, everything was bright, colorful, and completely magical.`;
        illustrationPrompt = `${input.styleName} style children book illustration of ${input.childName} walking through a gorgeous wonderland of ${input.themeName}, eyes wide with magic and wonder, wearing a beautiful ${favoriteColor} jacket.`;
      }

      pages.push({
        pageNumber: i,
        text: text,
        illustrationPrompt: illustrationPrompt,
      });
    }

    return {
      title: `${input.childName} and ${input.storylineTitle}`,
      summary: `A delightful children's story about ${input.childName} exploring the wonders of ${input.themeName} and learning that ${input.moral.toLowerCase()}.`,
      characterBible: {
        description: `${input.childName} is a wonderful child with ${input.childDetails?.hairColor?.toLowerCase() || 'brown'} hair and ${input.childDetails?.eyeColor?.toLowerCase() || 'brown'} eyes, wearing bright ${favoriteColor} clothing.`,
        appearance: `${input.childDetails?.hairColor || 'brown'} hair, ${input.childDetails?.eyeColor || 'brown'} eyes, wearing ${favoriteColor} clothing`,
        traits: traitsList
      },
      pages: pages
    };
  }
}
