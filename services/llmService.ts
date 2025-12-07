
import { GoogleGenAI } from "@google/genai";

// --- Types ---
export interface StreamCallbacks {
  onChunk: (text: string) => void;
  onError: (error: string) => void;
  onComplete?: () => void;
}

/**
 * Compatible with OpenAI-style endpoints.
 * Tuned for Alibaba DashScope (DeepSeek/Qwen).
 * URL: https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions
 */
export const streamOpenAICompatible = async (
  endpoint: string,
  modelId: string,
  prompt: string,
  apiKey: string,
  callbacks: StreamCallbacks,
  useThinking: boolean = true // Default try to use thinking if applicable
) => {
  if (!apiKey) {
    callbacks.onError("Missing API Key.");
    return;
  }

  const makeRequest = async (enableThinking: boolean) => {
    // Correct payload structure for DashScope
    const body: any = {
        model: modelId,
        messages: [{ role: "user", content: prompt }],
        stream: true,
    };

    if (enableThinking && (modelId.includes('qwen') || modelId.includes('deepseek'))) {
        // Correct location for enable_thinking in standard DashScope calls via generic HTTP
        // Usually passed as top-level params for their specific endpoint, or inside a specific config
        // For 'compatible-mode', it accepts extended params at root.
        body["enable_thinking"] = true;
        body["thinking_budget"] = 10240; // Conservative budget
    }

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      // If 400 error and we tried thinking, maybe model doesn't support it. Retry without.
      if (response.status === 400 && enableThinking) {
          throw new Error("RETRY_WITHOUT_THINKING");
      }
      throw new Error(errData.error?.message || `HTTP Error: ${response.status}`);
    }

    if (!response.body) throw new Error("ReadableStream not supported.");
    return response.body;
  };

  try {
    let streamBody;
    try {
        streamBody = await makeRequest(useThinking);
    } catch (e: any) {
        if (e.message === "RETRY_WITHOUT_THINKING") {
             console.warn("Model does not support thinking param, retrying standard...");
             streamBody = await makeRequest(false);
        } else {
            throw e;
        }
    }

    if (!streamBody) return;

    const reader = streamBody.getReader();
    const decoder = new TextDecoder("utf-8");
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      buffer += chunk;

      const lines = buffer.split("\n");
      buffer = lines.pop() || ""; 

      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith("data: ")) {
          const dataStr = trimmed.slice(6);
          if (dataStr === "[DONE]") continue;
          try {
            const data = JSON.parse(dataStr);
            const choice = data.choices?.[0];
            const delta = choice?.delta;
            
            // Handle DeepSeek/Qwen Reasoning Content
            if (delta?.reasoning_content) {
                callbacks.onChunk(`> *Thinking...* ${delta.reasoning_content}\n`);
            }
            
            if (delta?.content) {
                callbacks.onChunk(delta.content);
            }
          } catch (e) {
            // Ignore parse errors for incomplete chunks
          }
        }
      }
    }
    callbacks.onComplete?.();

  } catch (error: any) {
    console.error("API Request Error:", error);
    callbacks.onError(error.message || "Connection Failed");
  }
};
