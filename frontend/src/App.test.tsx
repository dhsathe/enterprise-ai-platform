import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { cleanup, render, screen } from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import { sendChatMessage } from "./services/api/chatApi";

import type { ChatResponse } from "./services/api/chatApi";

import App from "./App";

vi.mock("./services/api/chatApi", () => ({
  sendChatMessage: vi.fn(),
}));

const mockedSendChatMessage = vi.mocked(sendChatMessage);

describe("App component", () => {
  beforeEach(() => {
    mockedSendChatMessage.mockReset();
  });

  afterEach(() => {
    cleanup();
  });

  it("should render the Enterprise AI welcome screen", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", {
        name: "Welcome to Enterprise AI",
      }),
    ).toBeInTheDocument();
  });

  it("should display the chat suggestions", () => {
    render(<App />);

    expect(
      screen.getByRole("button", {
        name: "Explain RAG architecture",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Understand AI agents",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Explore AI architecture",
      }),
    ).toBeInTheDocument();
  });

  it("should populate the input when a suggestion is clicked", async () => {
    const user = userEvent.setup();

    render(<App />);

    const suggestionButton = screen.getByRole("button", {
      name: "Explain RAG architecture",
    });

    await user.click(suggestionButton);

    expect(
      screen.getByPlaceholderText("Ask anything about your knowledge..."),
    ).toHaveValue("Explain RAG architecture");
  });

  it("should send a message and display the AI response", async () => {
    const user = userEvent.setup();

    mockedSendChatMessage.mockResolvedValue({
      provider: "gemini",
      model: "test-model",
      response: "RAG combines retrieval and generation.",
    });

    render(<App />);

    const messageInput = screen.getByPlaceholderText(
      "Ask anything about your knowledge...",
    );

    await user.type(messageInput, "Explain RAG architecture");

    await user.click(
      screen.getByRole("button", {
        name: "Send",
      }),
    );

    expect(
      await screen.findByText("RAG combines retrieval and generation."),
    ).toBeInTheDocument();

    expect(mockedSendChatMessage).toHaveBeenCalledExactlyOnceWith(
      "Explain RAG architecture",
    );

    expect(messageInput).toHaveValue("");
  });

  it("should display loading state while waiting for the API response", async () => {
    const user = userEvent.setup();

    let resolveRequest: ((value: ChatResponse) => void) | undefined;

    mockedSendChatMessage.mockImplementation(
      (): Promise<ChatResponse> =>
        new Promise<ChatResponse>((resolve) => {
          resolveRequest = resolve;
        }),
    );

    render(<App />);

    const messageInput = screen.getByPlaceholderText(
      "Ask anything about your knowledge...",
    );

    await user.type(messageInput, "Explain RAG");

    await user.click(
      screen.getByRole("button", {
        name: "Send",
      }),
    );

    expect(screen.getByText("Thinking...")).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Sending...",
      }),
    ).toBeDisabled();

    if (resolveRequest === undefined) {
      throw new Error("API request resolver was not initialized.");
    }

    resolveRequest({
      provider: "gemini",
      model: "test-model",
      response: "RAG explanation",
    });

    expect(await screen.findByText("RAG explanation")).toBeInTheDocument();

    const sendButton = screen.getByRole("button", {
      name: "Send",
    });

    expect(sendButton).toBeDisabled();

    await user.type(messageInput, "Next question");

    expect(sendButton).toBeEnabled();
  });

  it("should display an error when the API request fails", async () => {
    const user = userEvent.setup();

    mockedSendChatMessage.mockRejectedValue(
      new Error("Unable to connect to AI service."),
    );

    const consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);

    render(<App />);

    const messageInput = screen.getByPlaceholderText(
      "Ask anything about your knowledge...",
    );

    await user.type(messageInput, "Explain RAG");

    await user.click(
      screen.getByRole("button", {
        name: "Send",
      }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Unable to connect to AI service.",
    );

    const sendButton = screen.getByRole("button", {
      name: "Send",
    });

    expect(sendButton).toBeDisabled();

    await user.type(messageInput, "Try again");

    expect(sendButton).toBeEnabled();

    expect(consoleErrorSpy).toHaveBeenCalled();
  });

  it("should clear the conversation when New Chat is clicked", async () => {
    const user = userEvent.setup();

    mockedSendChatMessage.mockResolvedValue({
      provider: "gemini",
      model: "test-model",
      response: "This is an AI response.",
    });

    render(<App />);

    const messageInput = screen.getByPlaceholderText(
      "Ask anything about your knowledge...",
    );

    await user.type(messageInput, "Hello AI");

    await user.click(
      screen.getByRole("button", {
        name: "Send",
      }),
    );

    expect(
      await screen.findByText("This is an AI response."),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", {
        name: /New Chat/,
      }),
    );

    expect(
      screen.getByRole("heading", {
        name: "Welcome to Enterprise AI",
      }),
    ).toBeInTheDocument();

    expect(
      screen.queryByText("This is an AI response."),
    ).not.toBeInTheDocument();

    expect(messageInput).toHaveValue("");
  });
});
