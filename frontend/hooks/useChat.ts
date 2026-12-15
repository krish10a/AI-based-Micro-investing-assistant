"use client";

import { useState, useCallback } from "react";
import { chatApi, ChatMessage } from "@/lib/api/chat";

interface UseChatOptions {
  initialMessages?: ChatMessage[];
  autoScroll?: boolean;
}

export function useChat(options: UseChatOptions = {}) {
  const { initialMessages = [] } = options;
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const sendMessage = useCallback(async (message: string) => {
    const userMessage: ChatMessage = {
      role: "user",
      content: message,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);

    let assistantMessage = "";

    try {
      await chatApi.sendMessage(
        message,
        (chunk) => {
          assistantMessage += chunk;
          setMessages((prev) => {
            const lastMsg = prev[prev.length - 1];
            if (lastMsg?.role === "assistant") {
              return prev.map((m, i) =>
                i === prev.length - 1 ? { ...m, content: assistantMessage } : m
              );
            }
            return [...prev, { role: "assistant", content: assistantMessage }];
          });
        },
        (fullResponse) => {
          setMessages((prev) => {
            const lastMsg = prev[prev.length - 1];
            if (lastMsg?.role === "assistant") {
              return prev.map((m, i) =>
                i === prev.length - 1 ? { ...m, content: fullResponse } : m
              );
            }
            return [...prev, { role: "assistant", content: fullResponse }];
          });
        }
      );
    } catch (err) {
      setError(err as Error);
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    clearMessages,
  };
}
