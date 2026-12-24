
import { useState } from "react";

import { sendChatMessage } from "../../../services/api/chatApi";

import type {
  Message,
  UseChatReturn,
} from "../types/chat";

export function useChat(): UseChatReturn {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = async (input: string): Promise<void> => {
    const trimmedMessage: string = input.trim();

    if (!trimmedMessage || isLoading) {
      return;
    }

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmedMessage,
    };

    setMessages((previous: Message[]): Message[] => [
      ...previous,
      userMessage,
    ]);

    setError(null);
    setIsLoading(true);

    try {
      const result = await sendChatMessage(trimmedMessage);

      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: result.response,
      };

      setMessages((previous: Message[]): Message[] => [
        ...previous,
        assistantMessage,
      ]);
    } catch (err: unknown) {
      console.error("Chat API error:", err);

      const errorMessage: string =
        err instanceof Error
          ? err.message
          : "Unable to connect to AI service.";

      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = (): void => {
    setMessages([]);
    setError(null);
  };

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    clearChat,
  };
}
