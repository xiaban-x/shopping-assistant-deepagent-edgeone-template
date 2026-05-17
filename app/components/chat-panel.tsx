"use client";

import { useState, useRef, useEffect, useCallback, useMemo, forwardRef, useImperativeHandle } from "react";
import { MessageBubble, Message } from "./message-bubble";
import { ChatInput } from "./chat-input";
import { TokenUsage } from "@/components/ui/token-usage";
import { useI18n } from "@/lib/i18n";
import { Product } from "../page";

interface ChatPanelProps {
  onProductsFound: (products: Product[]) => void;
}

export interface ChatPanelHandle {
  sendMessage: (content: string) => void;
}

export const ChatPanel = forwardRef<ChatPanelHandle, ChatPanelProps>(
  function ChatPanel({ onProductsFound }, ref) {
  const { t } = useI18n();
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const [statusText, setStatusText] = useState("");
  const [tokenUsage, setTokenUsage] = useState({ input: 0, output: 0 });
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const conversationId = useMemo(() => crypto.randomUUID(), []);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamingContent, scrollToBottom]);

  const handleSend = useCallback(async (content: string) => {
    const userMessage: Message = { role: "user", content };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);
    setStreamingContent("");
    setStatusText("");
    setTokenUsage({ input: 0, output: 0 });

    abortControllerRef.current = new AbortController();

    try {
      const response = await fetch("/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "pages-agent-conversation-id": conversationId,
        },
        body: JSON.stringify({ message: content }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No reader");

      const decoder = new TextDecoder();
      let accumulated = "";
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = line.slice(6);
          if (data === "[DONE]") break;

          try {
            const event = JSON.parse(data);
            switch (event.type) {
              case "ai_response":
                accumulated += event.content;
                setStreamingContent(accumulated);
                break;
              case "tool_call":
                if (event.name === "search_products") {
                  setStatusText(t.searching);
                } else if (event.name === "compare_products") {
                  setStatusText(t.comparing);
                } else if (event.name === "check_inventory") {
                  setStatusText(t.checkingInventory);
                } else if (event.name === "place_order") {
                  setStatusText(t.placingOrder);
                } else {
                  setStatusText(`⚙️ ${event.name}...`);
                }
                break;
              case "tool_result":
                setStatusText("");
                if (event.name === "search_products" || event.name === "compare_products") {
                  try {
                    const products = JSON.parse(event.content);
                    if (Array.isArray(products)) {
                      onProductsFound(products);
                    }
                  } catch {
                    // not JSON products
                  }
                }
                break;
              case "ping":
                break;
              case "usage":
                setTokenUsage({ input: event.input_tokens || 0, output: event.output_tokens || 0 });
                break;
              case "error_message":
                accumulated += `\n\n⚠️ ${event.content}`;
                setStreamingContent(accumulated);
                break;
            }
          } catch {
            // skip invalid JSON
          }
        }
      }

      if (accumulated) {
        setMessages((prev) => [...prev, { role: "assistant", content: accumulated }]);
      }
    } catch (err: unknown) {
      const error = err as Error;
      if (error.name !== "AbortError") {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: `Sorry, an error occurred: ${error.message}` },
        ]);
      }
    } finally {
      setIsLoading(false);
      setStreamingContent("");
      setStatusText("");
      abortControllerRef.current = null;
    }
  }, [conversationId, onProductsFound, t]);

  useImperativeHandle(ref, () => ({
    sendMessage: (content: string) => {
      if (!isLoading) handleSend(content);
    },
  }), [isLoading, handleSend]);

  const handleStop = () => {
    abortControllerRef.current?.abort();
  };

  return (
    <>
      <div className="p-4 border-b border-gray-200 bg-white">
        <h1 className="text-xl font-bold text-gray-800">{t.title}</h1>
        <p className="text-sm text-gray-500">{t.description}</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
        {messages.length === 0 && !isLoading && (
          <div className="text-center text-gray-400 mt-12">
            <p className="text-lg">{t.welcome}</p>
            <p className="text-sm mt-2">{t.welcomeHint}</p>
          </div>
        )}

        {messages.map((msg, idx) => (
          <MessageBubble key={idx} message={msg} />
        ))}

        {streamingContent && (
          <MessageBubble message={{ role: "assistant", content: streamingContent }} isStreaming />
        )}

        {statusText && (
          <div className="flex items-center gap-2 text-sm text-gray-500 pl-10">
            <span className="animate-pulse">{statusText}</span>
          </div>
        )}

        <div ref={messagesEndRef} />

        {(tokenUsage.input > 0 || tokenUsage.output > 0) && (
          <div className="flex justify-center mt-2">
            <TokenUsage inputTokens={tokenUsage.input} outputTokens={tokenUsage.output} />
          </div>
        )}
      </div>

      <ChatInput onSend={handleSend} onStop={handleStop} isLoading={isLoading} />
    </>
  );
});
