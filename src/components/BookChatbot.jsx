/**
 * BookChatbot.jsx — Floating Book Assistant widget
 *
 * Features
 * ─────────
 * • Floating action button (bottom-right) — opens/closes the chat panel
 * • Recognises the 6 canonical question intents with quick-reply chips
 * • Streams the OpenAI answer token-by-token (no wait for full response)
 * • Book context: user can type a book name; it gets resolved from the
 *   catalogue and shown as a "context pill" in the header
 * • Conversation history is kept in component state (cleared on close)
 * • Markdown-lite: bold (**text**), bullet lists, line breaks rendered
 */

import { useState, useRef, useEffect, useCallback } from "react";
import { MessageCircle, X, Send, Bot, User, ChevronDown, BookOpen, Sparkles, RotateCcw } from "lucide-react";
import { askBookAssistant, resolveBook, INTENTS } from "../lib/chatAgent";
import { allBooks } from "../data/books";

// ── Quick-reply chip definitions ──────────────────────────────────────────────
const QUICK_REPLIES = [
  { label: "What is it about?",       intent: INTENTS.ABOUT,    template: (b) => `What is "${b}" about?` },
  { label: "Summarize it",            intent: INTENTS.SUMMARY,  template: (b) => `Summarize "${b}"` },
  { label: "Who's the audience?",     intent: INTENTS.AUDIENCE, template: (b) => `Who is the target audience for "${b}"?` },
  { label: "How long is it?",         intent: INTENTS.LENGTH,   template: (b) => `How long is "${b}"? How many pages?` },
  { label: "Beginner-friendly?",      intent: INTENTS.BEGINNER, template: (b) => `Is "${b}" beginner-friendly?` },
  { label: "Similar books",           intent: INTENTS.SIMILAR,  template: (b) => `Give me books similar to "${b}"` },
];

// ── Tiny markdown renderer ────────────────────────────────────────────────────
function renderMarkdown(text) {
  // Split into lines and process
  const lines = text.split("\n");
  const elements = [];
  let key = 0;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) { elements.push(<br key={key++} />); continue; }

    // Bullet list item
    if (/^[-*•]\s/.test(trimmed)) {
      const content = trimmed.replace(/^[-*•]\s/, "");
      elements.push(
        <div key={key++} className="flex gap-1.5 my-0.5">
          <span className="text-purple-400 flex-shrink-0 mt-0.5">•</span>
          <span>{renderInline(content)}</span>
        </div>
      );
      continue;
    }

    // Numbered list
    if (/^\d+\.\s/.test(trimmed)) {
      const match = trimmed.match(/^(\d+)\.\s(.*)/);
      elements.push(
        <div key={key++} className="flex gap-1.5 my-0.5">
          <span className="text-purple-400 flex-shrink-0 font-semibold">{match[1]}.</span>
          <span>{renderInline(match[2])}</span>
        </div>
      );
      continue;
    }

    elements.push(<p key={key++} className="my-0.5">{renderInline(trimmed)}</p>);
  }
  return elements;
}

function renderInline(text) {
  // Bold: **text** or *text*
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i} className="text-white font-semibold">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return <em key={i} className="text-gray-200 italic">{part.slice(1, -1)}</em>;
    }
    return part;
  });
}

// ── Message bubble ────────────────────────────────────────────────────────────
function MessageBubble({ msg }) {
  const isUser = msg.role === "user";
  return (
    <div className={`flex gap-2 ${isUser ? "flex-row-reverse" : "flex-row"}`}>
      {/* Avatar */}
      <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center mt-0.5
        ${isUser ? "bg-blue-600" : "bg-purple-700"}`}>
        {isUser
          ? <User className="w-3 h-3 text-white" />
          : <Bot className="w-3 h-3 text-white" />}
      </div>
      {/* Bubble */}
      <div className={`max-w-[82%] rounded-2xl px-3 py-2 text-xs leading-relaxed
        ${isUser
          ? "bg-blue-600 text-white rounded-tr-sm"
          : "bg-[#1e1e32] border border-[#2e2e4a] text-gray-300 rounded-tl-sm"
        }`}>
        {msg.streaming
          ? <span>{renderMarkdown(msg.content)}<span className="inline-block w-1.5 h-3 bg-purple-400 ml-0.5 animate-pulse rounded-sm" /></span>
          : renderMarkdown(msg.content)
        }
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function BookChatbot() {
  const [open,        setOpen]        = useState(false);
  const [messages,    setMessages]    = useState([]);
  const [input,       setInput]       = useState("");
  const [loading,     setLoading]     = useState(false);
  const [activeBook,  setActiveBook]  = useState(null); // resolved book object
  const [bookInput,   setBookInput]   = useState("");   // raw book name typed in header
  const [bookSuggest, setBookSuggest] = useState([]);   // autocomplete suggestions
  const [hasApiKey,   setHasApiKey]   = useState(true);
  const messagesEndRef = useRef(null);
  const inputRef       = useRef(null);
  const abortRef       = useRef(null); // AbortController placeholder

  // Check API key on mount
  useEffect(() => {
    setHasApiKey(!!import.meta.env.VITE_GEMINI_API_KEY);
  }, []);

  // Auto-scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Focus input when panel opens
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 100);
  }, [open]);

  // Greet on first open
  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([{
        id: Date.now(),
        role: "assistant",
        content: "Hi! I'm your **Book Assistant** 📚\n\nType a book title in the field above, then ask me anything — I'll search the web to answer.\n\nOr pick a quick question below:",
        streaming: false,
      }]);
    }
  }, [open, messages.length]);

  // ── Book autocomplete ──────────────────────────────────────────────────────
  const handleBookInputChange = (val) => {
    setBookInput(val);
    if (val.trim().length < 2) { setBookSuggest([]); return; }
    const q = val.toLowerCase();
    setBookSuggest(
      allBooks
        .filter((b) => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q))
        .slice(0, 5)
    );
  };

  const selectBook = (book) => {
    setActiveBook(book);
    setBookInput(book.title);
    setBookSuggest([]);
    inputRef.current?.focus();
  };

  const clearBook = () => {
    setActiveBook(null);
    setBookInput("");
    setBookSuggest([]);
  };

  // ── Send a message ─────────────────────────────────────────────────────────
  const sendMessage = useCallback(async (text) => {
    if (!text.trim() || loading) return;

    // If user typed something that looks like a book title with no question, treat it as "about"
    const resolvedBook = resolveBook(text, activeBook);
    if (resolvedBook && !activeBook) setActiveBook(resolvedBook);

    const userMsg = { id: Date.now(), role: "user", content: text };
    const assistantId = Date.now() + 1;
    const assistantMsg = { id: assistantId, role: "assistant", content: "", streaming: true };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setInput("");
    setLoading(true);

    // Build history from prior messages (exclude the two we just added)
    const history = messages
      .filter((m) => !m.streaming)
      .map((m) => ({ role: m.role, content: m.content }));

    try {
      const stream = askBookAssistant({
        userMessage: text,
        bookContext: resolvedBook ?? activeBook,
        history,
      });

      let accumulated = "";
      for await (const chunk of stream) {
        accumulated += chunk;
        setMessages((prev) =>
          prev.map((m) => m.id === assistantId ? { ...m, content: accumulated } : m)
        );
      }
      // Mark streaming done
      setMessages((prev) =>
        prev.map((m) => m.id === assistantId ? { ...m, streaming: false } : m)
      );
    } catch (err) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? { ...m, content: `⚠️ ${err.message}`, streaming: false }
            : m
        )
      );
    } finally {
      setLoading(false);
    }
  }, [loading, messages, activeBook]);

  const handleQuickReply = (chip) => {
    const bookTitle = activeBook?.title ?? bookInput.trim() ?? "this book";
    sendMessage(chip.template(bookTitle));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(input); }
  };

  const handleReset = () => {
    setMessages([]);
    setActiveBook(null);
    setBookInput("");
    setBookSuggest([]);
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <>
      {/* ── Floating Action Button ─────────────────────────────────────── */}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Open Book Assistant"
        className={`fixed bottom-6 right-6 z-50 w-13 h-13 rounded-full flex items-center justify-center shadow-2xl transition-all duration-200
          ${open ? "bg-[#1e1e32] border border-[#3a3a5c] rotate-0 scale-95" : "bg-purple-700 hover:bg-purple-600 scale-100"}
        `}
        style={{ width: 52, height: 52 }}
      >
        {open
          ? <ChevronDown className="w-5 h-5 text-gray-300" />
          : (
            <span className="relative">
              <MessageCircle className="w-6 h-6 text-white" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-green-400 rounded-full border-2 border-purple-700" />
            </span>
          )
        }
      </button>

      {/* ── Chat Panel ──────────────────────────────────────────────────── */}
      {open && (
        <div
          className="fixed bottom-[72px] right-6 z-50 w-[360px] max-w-[calc(100vw-1.5rem)] flex flex-col rounded-2xl overflow-hidden shadow-2xl border border-[#2e2e4a]"
          style={{ height: "520px" }}
        >
          {/* Header */}
          <div className="bg-[#13131f] border-b border-[#2e2e4a] px-4 py-3 flex-shrink-0">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-purple-700 flex items-center justify-center">
                  <Sparkles className="w-3.5 h-3.5 text-white" />
                </div>
                <div>
                  <p className="text-white text-xs font-semibold leading-none">Book Assistant</p>
                  <p className="text-green-400 text-[10px] mt-0.5 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
                    Online · Web search enabled
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={handleReset} title="Clear chat" className="p-1.5 text-gray-500 hover:text-gray-300 transition-colors">
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => setOpen(false)} className="p-1.5 text-gray-500 hover:text-gray-300 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Book context picker */}
            <div className="relative">
              <div className="flex items-center gap-1.5 bg-[#1a1a2e] border border-[#2e2e4a] rounded-lg px-2.5 py-1.5">
                <BookOpen className="w-3 h-3 text-gray-500 flex-shrink-0" />
                <input
                  type="text"
                  value={bookInput}
                  onChange={(e) => handleBookInputChange(e.target.value)}
                  placeholder="Type a book title to focus on…"
                  className="flex-1 bg-transparent text-gray-300 text-xs outline-none placeholder-gray-600 min-w-0"
                />
                {activeBook && (
                  <button onClick={clearBook} className="text-gray-500 hover:text-gray-300 flex-shrink-0">
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Active book badge */}
              {activeBook && (
                <div className="mt-1 flex items-center gap-1.5 px-1">
                  <span className="w-2 h-2 rounded-full bg-purple-400 flex-shrink-0" />
                  <span className="text-purple-300 text-[10px] truncate">
                    Focused on: <strong className="font-semibold">{activeBook.title}</strong> by {activeBook.author}
                  </span>
                </div>
              )}

              {/* Autocomplete dropdown */}
              {bookSuggest.length > 0 && (
                <ul className="absolute left-0 right-0 top-full mt-1 bg-[#1e1e32] border border-[#2e2e4a] rounded-lg z-10 overflow-hidden shadow-xl">
                  {bookSuggest.map((b) => (
                    <li
                      key={b.id}
                      onMouseDown={() => selectBook(b)}
                      className="flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-[#252545] transition-colors"
                    >
                      <div
                        className="w-6 h-8 rounded flex-shrink-0 overflow-hidden"
                        style={{ background: b.coverBg }}
                      >
                        <img src={b.cover} alt={b.title} className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-white text-xs truncate">{b.title}</p>
                        <p className="text-gray-500 text-[10px]">by {b.author}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto bg-[#0f0f1a] px-3 py-3 space-y-3">
            {!hasApiKey && (
              <div className="bg-yellow-900/30 border border-yellow-700/40 rounded-lg px-3 py-2 text-yellow-300 text-xs">
                ⚠️ <strong>No API key.</strong> Add <code className="bg-yellow-900/40 px-1 rounded">VITE_GEMINI_API_KEY</code> to your <code className="bg-yellow-900/40 px-1 rounded">.env</code> file.{" "}
                <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer" className="underline">Get a free key →</a>
              </div>
            )}
            {messages.map((msg) => (
              <MessageBubble key={msg.id} msg={msg} />
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick-reply chips */}
          {!loading && (
            <div className="bg-[#0f0f1a] px-3 pt-2 pb-1 flex gap-1.5 flex-wrap flex-shrink-0 border-t border-[#1e1e2e]">
              {QUICK_REPLIES.map((chip) => (
                <button
                  key={chip.intent}
                  onClick={() => handleQuickReply(chip)}
                  disabled={!activeBook && !bookInput.trim()}
                  className="text-[10px] px-2.5 py-1 rounded-full border border-[#2e2e4a] text-gray-400 hover:text-white hover:border-purple-500 hover:bg-purple-600/10 transition-colors disabled:opacity-30 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  {chip.label}
                </button>
              ))}
            </div>
          )}

          {/* Input row */}
          <div className="bg-[#13131f] border-t border-[#2e2e4a] px-3 py-2.5 flex items-end gap-2 flex-shrink-0">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={activeBook ? `Ask anything about "${activeBook.title}"…` : "Ask about any book…"}
              rows={1}
              disabled={loading}
              className="flex-1 bg-[#1a1a2e] border border-[#2e2e4a] text-gray-300 text-xs rounded-xl px-3 py-2 resize-none focus:outline-none focus:border-purple-500 placeholder-gray-600 disabled:opacity-50 leading-relaxed"
              style={{ minHeight: 36, maxHeight: 96 }}
              onInput={(e) => {
                e.target.style.height = "auto";
                e.target.style.height = Math.min(e.target.scrollHeight, 96) + "px";
              }}
            />
            <button
              onClick={() => sendMessage(input)}
              disabled={loading || !input.trim()}
              className="flex-shrink-0 w-8 h-8 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
            >
              {loading
                ? <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <Send className="w-3.5 h-3.5 text-white" />
              }
            </button>
          </div>
        </div>
      )}
    </>
  );
}
