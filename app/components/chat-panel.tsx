"use client";

import {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { MessageBubble, type Message } from "./message-bubble";
import { ChatInput } from "./chat-input";
import { ProductCarousel } from "./cards/product-carousel";
import { SpecSelector } from "./cards/spec-selector";
import { AddressSelector } from "./cards/address-selector";
import { OrderConfirm } from "./cards/order-confirm";
import { PaymentCard } from "./cards/payment-card";
import { OrderStatus } from "./cards/order-status";
import { useI18n } from "@/lib/i18n";

interface ChatPanelProps {
  onStepChange: (step: string) => void;
}

export function ChatPanel({ onStepChange }: ChatPanelProps) {
  const { t } = useI18n();
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [statusText, setStatusText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const conversationId = useMemo(() => crypto.randomUUID(), []);

  const scrollToBottom = useCallback(() => {
    // 使用 requestAnimationFrame 避免滚动抖动
    requestAnimationFrame(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    });
  }, []);

  const prevMsgCount = useRef(0);
  useEffect(() => {
    if (messages.length > prevMsgCount.current) {
      scrollToBottom();
    }
    prevMsgCount.current = messages.length;
  }, [messages.length, scrollToBottom]);

  const handleSend = useCallback(
    async (content: string) => {
      // Don't show JSON actions as user messages in chat
      const isAction = content.startsWith("{");
      if (!isAction) {
        setMessages((prev) => [...prev, { role: "user", content }]);
      }

      setIsLoading(true);
      setStatusText("");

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

        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const reader = response.body?.getReader();
        if (!reader) throw new Error("No reader");

        const decoder = new TextDecoder();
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
                  // 每条 ai_response 是一个完整的消息（非流式 token）
                  if (event.content) {
                    setMessages((prev) => [
                      ...prev,
                      { role: "assistant", content: event.content },
                    ]);
                  }
                  break;

                case "card":
                  setMessages((prev) => [
                    ...prev,
                    { role: "assistant", content: "", card: { type: event.cardType, data: event.data } },
                  ]);
                  break;

                case "workflow_step":
                  setStatusText(event.label || event.step);
                  onStepChange(event.step);
                  break;

                case "ping":
                case "usage":
                  break;

                case "error_message":
                  setMessages((prev) => [
                    ...prev,
                    { role: "assistant", content: `⚠️ ${event.content}` },
                  ]);
                  break;
              }
            } catch {
              // skip invalid JSON
            }
          }
        }
      } catch (err: unknown) {
        const error = err as Error;
        if (error.name !== "AbortError") {
          setMessages((prev) => [
            ...prev,
            { role: "assistant", content: `抱歉，出了点问题：${error.message}` },
          ]);
        }
    } finally {
      setIsLoading(false);
      setStatusText("");
      abortControllerRef.current = null;
    }
    },
    [conversationId, onStepChange]
  );

  // Send structured actions from card interactions
  const sendActionMemo = useCallback(
    (action: Record<string, unknown>) => {
      if (!isLoading) handleSend(JSON.stringify(action));
    },
    [isLoading, handleSend]
  );

  const handleStop = () => {
    abortControllerRef.current?.abort();
    setIsLoading(false);
    // Notify backend to cancel the active run
    fetch("/stop", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "pages-agent-conversation-id": conversationId,
      },
      body: JSON.stringify({ conversation_id: conversationId }),
    }).catch(() => {});
  };

  // Render a card component based on type
  const renderCard = (card: { type: string; data: any }) => {
    switch (card.type) {
      case "product_list":
        return (
          <ProductCarousel
            products={card.data.products}
            onSelect={(productId) =>
              sendActionMemo({ action: "select_product", productId })
            }
          />
        );
      case "spec_selector":
        return (
          <SpecSelector
            product={card.data.product}
            options={card.data.options}
            onSubmit={(customization) =>
              sendActionMemo({
                action: "submit_customization",
                productId: card.data.product.id,
                customization,
              })
            }
          />
        );
      case "address_selector":
        return (
          <AddressSelector
            addresses={card.data.addresses}
            onSelect={(addressId) =>
              sendActionMemo({ action: "select_address", addressId })
            }
          />
        );
      case "order_confirm":
        return (
          <OrderConfirm
            order={card.data.order}
            onConfirm={() => sendActionMemo({ action: "confirm_order" })}
          />
        );
      case "payment":
        return (
          <PaymentCard
            orderId={card.data.orderId}
            amount={card.data.amount}
            methods={card.data.methods}
            onPay={(method) =>
              sendActionMemo({ action: "submit_payment", paymentMethod: method })
            }
          />
        );
      case "order_status":
        return <OrderStatus order={card.data.order} />;
      default:
        return null;
    }
  };

  return (
    <>
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 scrollbar-thin">
        {messages.length === 0 && !isLoading && (
          <div className="text-center text-gray-400 mt-16">
            <p className="text-5xl mb-3">🧋</p>
            <p className="text-base font-medium text-gray-600">{t.welcome}</p>
            <p className="text-sm mt-1 text-gray-400">{t.welcomeHint}</p>
          </div>
        )}

        {messages.map((msg, idx) =>
          msg.card ? (
            <div key={idx} className="flex justify-start">
              <div className="max-w-[90%]">{renderCard(msg.card)}</div>
            </div>
          ) : msg.content ? (
            <MessageBubble key={idx} message={msg} />
          ) : null
        )}

        {isLoading && (
          <div className="flex gap-2.5">
            <div className="w-7 h-7 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0 text-xs">
              🧋
            </div>
            <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-md px-3.5 py-2.5 shadow-sm">
              {statusText ? (
                <span className="text-xs text-gray-500">{statusText}</span>
              ) : (
                <div className="flex gap-1 items-center h-4">
                  <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              )}
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <ChatInput onSend={handleSend} onStop={handleStop} isLoading={isLoading} />
    </>
  );
}
