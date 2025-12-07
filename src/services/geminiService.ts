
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
        // Gemini 2.5 Flash works best with system instructions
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
