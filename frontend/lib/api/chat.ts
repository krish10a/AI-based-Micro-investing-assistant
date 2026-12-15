import { api } from "./client";

export interface ChatMessage {
  id?: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp?: string;
  suggestions?: string[];
}

export interface ChatRequest {
  message: string;
  context?: Record<string, unknown>;
}

const getChatErrorMessage = (error: unknown): string => {
  if (error && typeof error === "object") {
    const maybeError = error as { response?: { data?: unknown }; message?: unknown };
    return String(maybeError.response?.data || maybeError.message || "Unknown chat error");
  }

  return "Unknown chat error";
};

export const chatApi = {
  sendMessage: async (
    message: string,
    onStream: (chunk: string) => void,
    onComplete: (fullResponse: string) => void,
    userProfile?: Record<string, unknown>
  ): Promise<void> => {
    try {
      console.log("Chat API call:", { message, user_profile: userProfile });
      const response = await api.post<{ response?: string }>("/chat", { message, user_profile: userProfile });
      console.log("Chat API response:", response);
      // Backend returns { response: string }
      const fullResponse = response?.response || "I received your message. How can I help you further?";

      // We simulate streaming since backend returns normal JSON
      onStream(fullResponse);
      onComplete(fullResponse);
    } catch (error) {
      void getChatErrorMessage(error);
      const errResponse = "I'm having trouble processing your request. Please try again later.";
      onStream(errResponse);
      onComplete(errResponse);
    }
  },

  sendMessageSimple: async (message: string, userProfile?: Record<string, unknown>): Promise<ChatMessage> => {
    try {
      console.log("Chat API simple call:", { message, user_profile: userProfile });
      const data = await api.post<ChatMessage>("/chat", { message, user_profile: userProfile });
      console.log("Chat API simple response:", data);
      // Backend returns { response: string }, transform to ChatMessage format
      const responseText = (data as ChatMessage & { response?: string })?.response || data?.content || "I received your message. How can I help you further?";
      return {
        role: 'assistant' as const,
        content: responseText,
      };
    } catch (error) {
      void getChatErrorMessage(error);
      // Return fallback message instead of throwing
      return {
        role: 'assistant' as const,
        content: "I'm having trouble processing your request. Please try again later.",
      };
    }
  },
};
