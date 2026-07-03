import { AIProviderInterface } from "./types";
import { GeminiProvider } from "./geminiProvider";
import { OpenAIProvider } from "./openaiProvider";
import { ReplicateProvider } from "./replicateProvider";
import { StabilityProvider } from "./stabilityProvider";
import { OllamaProvider } from "./ollamaProvider";
import { ComfyUIProvider } from "./comfyuiProvider";

export * from "./types";
export * from "./geminiProvider";
export * from "./openaiProvider";
export * from "./replicateProvider";
export * from "./stabilityProvider";
export * from "./ollamaProvider";
export * from "./comfyuiProvider";

export function getProvider(slug: string): AIProviderInterface {
  switch (slug?.toLowerCase()) {
    case 'gemini':
      return new GeminiProvider();
    case 'openai':
      return new OpenAIProvider();
    case 'replicate':
      return new ReplicateProvider();
    case 'stability':
      return new StabilityProvider();
    case 'ollama':
      return new OllamaProvider();
    case 'comfyui':
      return new ComfyUIProvider();
    default:
      // default fallback is Gemini Provider
      return new GeminiProvider();
  }
}
