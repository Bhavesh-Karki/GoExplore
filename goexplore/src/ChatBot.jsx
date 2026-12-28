import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { apiRequest } from "./services/api";
import "./ChatBot.css";

const STARTER_PROMPTS = [
  "What packages are featured?",
  "Show beach trips",
  "How do I book a trip?",
  "Contact details",
];

function ChatBot() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef(null);

  const sessionId = user ? `user-${user.id}` : null;

  useEffect(() => {
    if (!isOpen || !isAuthenticated || !sessionId) return;
    apiRequest(`/chat/history?sessionId=${encodeURIComponent(sessionId)}`)
      .then((data) => {
        setMessages(data?.messages || []);
      })
      .catch(() => {});
  }, [isOpen, isAuthenticated, sessionId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const sendMessage = async (textToSend) => {
    const text = String(textToSend ?? input).trim();
    if (!text || sending) return;

    setError("");
    setInput("");
    const optimistic = { id: `tmp-${Date.now()}`, sender: "user", content: text };
    setMessages((prev) => [...prev, optimistic]);
    setSending(true);

    try {
      const data = await apiRequest("/chat", {
        method: "POST",
        body: { message: text, sessionId },
      });
      setMessages((prev) => [
        ...prev,
        data.message || { id: `bot-${Date.now()}`, sender: "assistant", content: data.reply },
      ]);
    } catch (err) {
      setError(err.message || "Unable to reach GoExplore AI right now.");
    } finally {
      setSending(false);
    }
  };

  const handleClear = async () => {
    if (!sessionId) return;
    try {
      await apiRequest(`/chat/history?sessionId=${encodeURIComponent(sessionId)}`, {
        method: "DELETE",
      });
      setMessages([]);
      setError("");
    } catch {
      setError("Could not clear chat history.");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <div className="chatbot-container">
      <button
        type="button"
        className={`chatbot-icon ${isOpen ? "is-open" : ""}`}
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Close GoExplore AI chat" : "Open GoExplore AI chat"}
        title={isOpen ? "Close GoExplore AI chat" : "Open GoExplore AI chat"}
      >
        {isOpen ? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        ) : (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        )}
      </button>

      {isOpen && (
        <div className="chatbot-popup" role="dialog" aria-label="GoExplore AI Assistant">
          <div className="chatbot-header">
            <div>
              <h3>GoExplore Assistant</h3>
              <span className="chatbot-subtitle">
                {isAuthenticated ? `Signed in as ${user?.role}` : "Client & Admin access"}
              </span>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {isAuthenticated && messages.length > 0 && (
                <button
                  type="button"
                  className="close-btn"
                  onClick={handleClear}
                  title="Clear chat"
                  aria-label="Clear chat history"
                >
                  ↺
                </button>
              )}
              <button
                type="button"
                className="close-btn"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
              >
                ✕
              </button>
            </div>
          </div>

          {!isAuthenticated ? (
            <div className="chatbot-locked">
              <div className="chatbot-locked-icon">🔒</div>
              <h4>Sign in to chat</h4>
              <p>
                Guests can browse GoExplore in view-only mode. Sign in or create a Client account to chat with our AI travel assistant and book trips.
              </p>
              <button
                type="button"
                className="btn-primary-ge"
                onClick={() => {
                  setIsOpen(false);
                  navigate("/login");
                }}
              >
                Sign In / Register
              </button>
            </div>
          ) : (
            <div className="chatbot-body">
              <div className="chatbot-messages">
                <div className="chat-bubble chat-bubble-bot">
                  Hi {user?.name?.split(" ")[0]}! Ask me anything about GoExplore packages, destinations, booking steps, or contact details.
                </div>

                {messages.length === 0 && (
                  <div className="chatbot-starters">
                    {STARTER_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        className="starter-chip"
                        onClick={() => sendMessage(prompt)}
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                )}

                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`chat-bubble ${m.sender === "user" ? "chat-bubble-user" : "chat-bubble-bot"}`}
                  >
                    {m.content}
                  </div>
                ))}

                {sending && (
                  <div className="chat-bubble chat-bubble-bot chat-typing">Thinking...</div>
                )}

                <div ref={endRef} />
              </div>

              {error && <div className="chatbot-error">{error}</div>}

              <form onSubmit={handleSubmit} className="chatbot-composer">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about GoExplore..."
                  disabled={sending}
                  maxLength={1000}
                />
                <button type="submit" className="chatbot-send-btn" disabled={sending || !input.trim()}>
                  Send
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default ChatBot;
