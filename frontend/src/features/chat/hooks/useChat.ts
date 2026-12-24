import { useCallback, useEffect, useRef, useState } from "react";

import { sendChatMessage } from "../../../services/api/chatApi";

import type { Message, UseChatReturn } from "../types/chat";

export function useChat(): UseChatReturn {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const requestIdRef = useRef<number>(0);
  const requestInFlightRef = useRef<boolean>(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      requestIdRef.current += 1;
      abortControllerRef.current?.abort();
    };
  }, []);

  const sendMessage = useCallback(async (input: string): Promise<void> => {
    const trimmedMessage = input.trim();

    if (!trimmedMessage || requestInFlightRef.current) {
      return;
    }

    requestInFlightRef.current = true;
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmedMessage,
    };

    setMessages((previous) => [...previous, userMessage]);
    setError(null);
    setIsLoading(true);

    try {
      const result = await sendChatMessage(trimmedMessage, controller.signal);

      if (requestId !== requestIdRef.current) {
        return;
      }

      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: result.response,
      };

      setMessages((previous) => [...previous, assistantMessage]);
    } catch (err: unknown) {
      if (controller.signal.aborted || requestId !== requestIdRef.current) {
        return;
      }

      const errorMessage =
        err instanceof Error
          ? err.message
          : "Unable to connect to the AI service.";

      setError(errorMessage);
      console.error("Chat API request failed:", err);
    } finally {
      if (requestId === requestIdRef.current) {
        requestInFlightRef.current = false;
        abortControllerRef.current = null;
        setIsLoading(false);
      }
    }
  }, []);

  const clearChat = useCallback((): void => {
    requestIdRef.current += 1;
    requestInFlightRef.current = false;
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;

    setMessages([]);
    setError(null);
    setIsLoading(false);
  }, []);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    clearChat,
  };
}
