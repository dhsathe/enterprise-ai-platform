import { useState } from "react";

import type { ChangeEvent, KeyboardEvent } from "react";

import { useChat } from "../features/chat/hooks/useChat";

import type { Message } from "../features/chat/types/chat";

import "./ChatPage.css";

export function ChatPage() {
  const [message, setMessage] = useState<string>("");

  const { messages, isLoading, error, sendMessage, clearChat } = useChat();

  const handleSendMessage = async (): Promise<void> => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage || isLoading) {
      return;
    }

    setMessage("");
    await sendMessage(trimmedMessage);
  };

  const handleMessageChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setMessage(event.currentTarget.value);
  };

  const handleMessageKeyDown = (
    event: KeyboardEvent<HTMLInputElement>,
  ): void => {
    if (event.key === "Enter" && !event.nativeEvent.isComposing) {
      void handleSendMessage();
    }
  };

  const handleNewChat = (): void => {
    clearChat();
    setMessage("");
  };

  return (
    <section className="chat-page">
      <div className="chat-page-heading">
        <div>
          <h1>AI Assistant</h1>
          <p>Ask questions and explore enterprise knowledge.</p>
        </div>

        <button
          type="button"
          className="chat-new-button"
          onClick={handleNewChat}
        >
          + New Chat
        </button>
      </div>

      <div className="chat-page-workspace">
        {messages.length === 0 ? (
          <div className="chat-welcome">
            <div className="chat-ai-avatar">AI</div>

            <h2>Welcome to Enterprise AI</h2>

            <p>
              Ask questions, explore your knowledge base, and work with
              intelligent AI agents.
            </p>

            <div className="chat-suggestions">
              <button
                type="button"
                onClick={() => setMessage("Explain RAG architecture")}
              >
                Explain RAG architecture
              </button>

              <button
                type="button"
                onClick={() => setMessage("How do AI agents work?")}
              >
                Understand AI agents
              </button>

              <button
                type="button"
                onClick={() => setMessage("Explain enterprise AI architecture")}
              >
                Explore AI architecture
              </button>
            </div>
          </div>
        ) : (
          <div className="chat-message-list" aria-live="polite">
            {messages.map((item: Message) => (
              <div key={item.id} className={`chat-message ${item.role}`}>
                <strong>{item.role === "user" ? "You" : "AI Assistant"}</strong>

                <p>{item.content}</p>
              </div>
            ))}

            {isLoading && (
              <div className="chat-message assistant">
                <strong>AI Assistant</strong>
                <p>Thinking...</p>
              </div>
            )}

            {error !== null && (
              <p className="chat-error" role="alert">
                {error}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="chat-page-input">
        <div className="chat-input-row">
          <input
            type="text"
            placeholder="Ask anything about your knowledge..."
            value={message}
            disabled={isLoading}
            onChange={handleMessageChange}
            onKeyDown={handleMessageKeyDown}
            aria-label="Chat message"
          />

          <button
            type="button"
            onClick={() => void handleSendMessage()}
            disabled={isLoading || !message.trim()}
          >
            {isLoading ? "Sending..." : "Send"}
          </button>
        </div>

        <small>
          AI responses may contain inaccuracies. Verify important information.
        </small>
      </div>
    </section>
  );
}
