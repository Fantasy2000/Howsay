
import { GoogleGenAI } from "@google/genai";

interface StreamCallbacks {
    onChunk: (text: string) => void;
    onError: (error: string) => void;
    onComplete?: () => void;
}

/**
 * Service to handle Gemini API interactions.
 */
export const generateGeminiResponseStream = async (
  modelId: string,
  prompt: string,
  apiKey: string,
  callbacks: StreamCallbacks
) => {
  if (!apiKey) {
    callbacks.onError("API Key is missing for Google Provider.");
    return;
  }

  // Initialize with the direct key provided
  const ai = new GoogleGenAI({ apiKey });

  try {
    const responseStream = await ai.models.generateContentStream({
      model: modelId,
      contents: prompt,
      config: {
        // Gemini 2.5 Flash works best with system instructions, but keeping it simple here
        // We can add thinkingConfig if needed for 2.5 models
      }
    });

    for await (const chunk of responseStream) {
      if (chunk.text) {
        callbacks.onChunk(chunk.text);
      }
    }
    
    if (callbacks.onComplete) {
        callbacks.onComplete();
    }
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    callbacks.onError(error.message || "Gemini API Request Failed");
  }
};

// Mock generator (Deprecated or unused if API works)
export const generateMockResponseStream = async (
  modelName: string,
  onChunk: (text: string) => void
) => {
  const mockText = `[${modelName} Simulated Response]\n\nThis is a simulated streaming response for **${modelName}**. \n\nIf you are seeing this, the API key might be missing or the model provider is not yet fully integrated.`;
  
  const tokens = mockText.split(/(?=\s)/); 
  
  for (const token of tokens) {
    await new Promise(resolve => setTimeout(resolve, 30 + Math.random() * 50));
    onChunk(token);
  }
};
