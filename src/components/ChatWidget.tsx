"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { MessageCircle, X, Send, Bot, User } from "lucide-react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hi! 👋 I'm Giestar's shopping assistant. How can I help you today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  const sendMessageDirect = useCallback(async (text: string, currentMessages: Message[]) => {
    if (!text.trim() || isLoading) return;

    const userMessage: Message = { role: "user", content: text.trim() };
    const newMessages = [...currentMessages, userMessage];
    setMessages(newMessages);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
      });

      const data = await res.json();
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Sorry, I'm having trouble connecting. Please try again!" },
      ]);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading]);

  const handleSend = () => {
    sendMessageDirect(input, messages);
  };

  const handleQuickAction = (text: string) => {
    sendMessageDirect(text, messages);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Chat with us"
        id="chat-toggle-btn"
        style={{
          position: "fixed",
          bottom: "1.5rem",
          right: "1.5rem",
          zIndex: 999,
          width: "3.5rem",
          height: "3.5rem",
          borderRadius: "50%",
          background: "var(--ink)",
          color: "#fff",
          border: "none",
          cursor: "pointer",
          display: "grid",
          placeItems: "center",
          boxShadow: "0 4px 24px rgba(0,0,0,0.25)",
          transition: "transform 300ms cubic-bezier(0.2,0.9,0.2,1), box-shadow 300ms ease",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "scale(1.1)";
          e.currentTarget.style.boxShadow = "0 6px 32px rgba(0,0,0,0.35)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "scale(1)";
          e.currentTarget.style.boxShadow = "0 4px 24px rgba(0,0,0,0.25)";
        }}
      >
        {isOpen ? <X size={22} /> : <MessageCircle size={22} />}
      </button>

      {/* Chat Panel */}
      {isOpen && (
        <div
          className="chat-panel-animate"
          style={{
            position: "fixed",
            bottom: "6rem",
            right: "1.5rem",
            zIndex: 998,
            width: "22rem",
            maxHeight: "32rem",
            borderRadius: "var(--radius-card-lg, 1.25rem)",
            background: "var(--background)",
            border: "1px solid var(--hairline)",
            boxShadow: "0 16px 48px rgba(0,0,0,0.15)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: "1rem 1.25rem",
              background: "var(--ink)",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
            }}
          >
            <div
              style={{
                width: "2rem",
                height: "2rem",
                borderRadius: "50%",
                background: "rgba(255,255,255,0.15)",
                display: "grid",
                placeItems: "center",
              }}
            >
              <Bot size={16} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>Giestar Assistant</div>
              <div style={{ fontSize: "0.65rem", opacity: 0.7 }}>Online • Typically replies instantly</div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              style={{
                background: "transparent",
                border: "none",
                color: "#fff",
                cursor: "pointer",
                opacity: 0.7,
              }}
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages Area */}
          <div
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "1rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.75rem",
              minHeight: "16rem",
              maxHeight: "20rem",
            }}
          >
            {messages.map((msg, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  gap: "0.5rem",
                  alignItems: "flex-start",
                  flexDirection: msg.role === "user" ? "row-reverse" : "row",
                }}
              >
                <div
                  style={{
                    width: "1.5rem",
                    height: "1.5rem",
                    borderRadius: "50%",
                    background: msg.role === "user" ? "var(--brand)" : "var(--surface)",
                    border: msg.role === "assistant" ? "1px solid var(--hairline)" : "none",
                    display: "grid",
                    placeItems: "center",
                    flexShrink: 0,
                    marginTop: "0.1rem",
                  }}
                >
                  {msg.role === "user" ? (
                    <User size={10} color="#fff" />
                  ) : (
                    <Bot size={10} />
                  )}
                </div>
                <div
                  style={{
                    padding: "0.6rem 0.9rem",
                    borderRadius: msg.role === "user" ? "1rem 1rem 0.25rem 1rem" : "1rem 1rem 1rem 0.25rem",
                    background: msg.role === "user" ? "var(--ink)" : "var(--surface)",
                    color: msg.role === "user" ? "#fff" : "var(--ink)",
                    fontSize: "0.8rem",
                    lineHeight: 1.5,
                    maxWidth: "85%",
                    wordBreak: "break-word",
                  }}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {isLoading && (
              <div style={{ display: "flex", gap: "0.5rem", alignItems: "flex-start" }}>
                <div
                  style={{
                    width: "1.5rem",
                    height: "1.5rem",
                    borderRadius: "50%",
                    background: "var(--surface)",
                    border: "1px solid var(--hairline)",
                    display: "grid",
                    placeItems: "center",
                    flexShrink: 0,
                  }}
                >
                  <Bot size={10} />
                </div>
                <div
                  style={{
                    padding: "0.6rem 0.9rem",
                    borderRadius: "1rem 1rem 1rem 0.25rem",
                    background: "var(--surface)",
                    fontSize: "0.8rem",
                    display: "flex",
                    gap: "0.3rem",
                    alignItems: "center",
                  }}
                >
                  <span className="chat-typing-dot" style={{ animationDelay: "0ms" }}>•</span>
                  <span className="chat-typing-dot" style={{ animationDelay: "150ms" }}>•</span>
                  <span className="chat-typing-dot" style={{ animationDelay: "300ms" }}>•</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Actions */}
          <div
            style={{
              padding: "0.5rem 1rem 0",
              display: "flex",
              gap: "0.4rem",
              flexWrap: "wrap",
            }}
          >
            {["Shipping info", "Size guide", "Payment methods"].map((q) => (
              <button
                key={q}
                onClick={() => handleQuickAction(q)}
                disabled={isLoading}
                style={{
                  padding: "0.3rem 0.6rem",
                  borderRadius: "1rem",
                  border: "1px solid var(--hairline)",
                  background: "var(--background)",
                  color: "var(--ink-soft)",
                  fontSize: "0.65rem",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <div
            style={{
              padding: "0.75rem 1rem",
              borderTop: "1px solid var(--hairline)",
              display: "flex",
              gap: "0.5rem",
              alignItems: "center",
            }}
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a message..."
              disabled={isLoading}
              style={{
                flex: 1,
                border: "none",
                background: "transparent",
                fontSize: "0.85rem",
                color: "var(--ink)",
                outline: "none",
                fontFamily: "inherit",
              }}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              style={{
                width: "2rem",
                height: "2rem",
                borderRadius: "50%",
                background: input.trim() ? "var(--ink)" : "var(--surface)",
                color: input.trim() ? "#fff" : "var(--ink-soft)",
                border: "none",
                cursor: input.trim() ? "pointer" : "default",
                display: "grid",
                placeItems: "center",
                transition: "all 200ms",
              }}
            >
              <Send size={14} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
