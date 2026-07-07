/**
 * chatAgent.js — Book Assistant powered by Google Gemini
 *
 * Uses @google/genai (GoogleGenAI) with gemini-2.5-flash and
 * generateContentStream for token-by-token streaming responses.
 *
 * INTENT DETECTION  (client-side, zero extra API calls)
 * ─────────────────────────────────────────────────────
 * Six canonical question types are matched against the user's raw message
 * with regex patterns before the Gemini call. The detected intent shapes
 * the system instruction so the model knows exactly what kind of answer
 * is expected.
 *
 * BOOK RESOLUTION
 * ───────────────
 * The user's message is matched against our local catalogue (case-insensitive,
 * longest-title-first to avoid prefix ambiguity). When a match is found the
 * full book record is embedded in the system instruction as authoritative
 * ground truth — Gemini never needs to guess our own inventory data.
 *
 * CONVERSATION HISTORY
 * ────────────────────
 * We manually reconstruct the `contents` array from the component's message
 * history using the Gemini format: alternating user / model turns.
 *
 * PUBLIC API
 * ──────────
 * askBookAssistant({ userMessage, bookContext?, history? })
 *   → AsyncGenerator<string>   streams the answer chunk by chunk
 *
 * detectIntent(message)  → Intent string
 * resolveBook(message, explicitBook?)  → book object | null
 */

import { GoogleGenAI } from "@google/genai";
import { allBooks } from "../data/books";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY ?? "";
const MODEL   = "gemini-2.5-flash";

// ── Intent taxonomy ───────────────────────────────────────────────────────────
export const INTENTS = {
  ABOUT:    "about",
  SUMMARY:  "summary",
  AUDIENCE: "audience",
  LENGTH:   "length",
  BEGINNER: "beginner",
  SIMILAR:  "similar",
  GENERAL:  "general",
};

const INTENT_PATTERNS = [
  { intent: INTENTS.SUMMARY,  patterns: [/\bsummar/i, /\bsynopsis\b/i, /\bbrief(ly)?\b/i, /\bwhat happens\b/i, /\btell me about\b/i] },
  { intent: INTENTS.ABOUT,    patterns: [/\bwhat (is|'s) (this |the )?book about\b/i, /\bwhat (is|'s) it about\b/i, /\bbook about\b/i] },
  { intent: INTENTS.AUDIENCE, patterns: [/\b(target )?audience\b/i, /\bwho (should|is it for|will enjoy|would like)\b/i, /\bwho (reads|is this for)\b/i] },
  { intent: INTENTS.LENGTH,   patterns: [/\bhow long\b/i, /\bpage count\b/i, /\bhow many pages\b/i, /\blength\b/i, /\bnumber of pages\b/i] },
  { intent: INTENTS.BEGINNER, patterns: [/\bbeginner\b/i, /\beasy to (read|understand)\b/i, /\bnewcomer\b/i, /\bstarter\b/i, /\bfor (a )?novice\b/i, /\bfriendly\b/i] },
  { intent: INTENTS.SIMILAR,  patterns: [/\bsimilar\b/i, /\blike (this|it)\b/i, /\brecommend\b/i, /\bmore (like|books)\b/i, /\brelated\b/i, /\bother books\b/i] },
];

export function detectIntent(message) {
  for (const { intent, patterns } of INTENT_PATTERNS) {
    if (patterns.some((p) => p.test(message))) return intent;
  }
  return INTENTS.GENERAL;
}

// ── Book resolver ─────────────────────────────────────────────────────────────
export function resolveBook(message, explicitBook = null) {
  if (explicitBook) return explicitBook;
  const lower  = message.toLowerCase();
  const sorted = [...allBooks].sort((a, b) => b.title.length - a.title.length);
  return sorted.find((b) => lower.includes(b.title.toLowerCase())) ?? null;
}

// ── System instruction builder ────────────────────────────────────────────────
function buildSystemInstruction(intent, book) {
  const intentGuide = {
    [INTENTS.ABOUT]:    "Give a rich 2-3 paragraph overview of what the book is about — its core premise, themes, and why it matters.",
    [INTENTS.SUMMARY]:  "Provide a concise but thorough plot/content summary. For non-fiction explain the key ideas; for fiction give a spoiler-light synopsis.",
    [INTENTS.AUDIENCE]: "Describe who the target audience is — age group, interests, prior knowledge required, and what kind of reader will love it most.",
    [INTENTS.LENGTH]:   "State the approximate page count and reading time. If exact count is unavailable give a best estimate and say so.",
    [INTENTS.BEGINNER]: "Explain clearly whether the book is accessible to beginners — consider vocabulary, assumed prior knowledge, pacing, and structure.",
    [INTENTS.SIMILAR]:  "Recommend 4-6 similar books with a one-sentence reason for each. Where relevant, mention if any are available in the Bookworm catalogue.",
    [INTENTS.GENERAL]:  "Answer the user's question helpfully and accurately about the book.",
  };

  const catalogueSection = book
    ? `\n\n## Bookworm Catalogue Record (treat as authoritative store data)\n` +
      `- **Title:** ${book.title}\n` +
      `- **Author:** ${book.author}\n` +
      `- **Publisher:** ${book.publisher}\n` +
      `- **Format:** ${book.format}\n` +
      `- **Genres:** ${book.genres.join(", ")}\n` +
      `- **Language:** ${book.language}\n` +
      `- **Price:** ₹${book.price}\n` +
      `- **Rating:** ${book.rating}/5 · ${book.sells} copies sold\n` +
      `- **Description:** ${book.description}\n` +
      `- **Extended description:** ${book.longDescription}\n`
    : "";

  return (
    `You are the Bookworm Book Assistant — a knowledgeable, friendly literary guide inside an online bookstore.\n` +
    `Answer questions about books accurately. You may use your knowledge about real-world books.\n` +
    `Always cite your sources briefly when referencing external information (e.g. "According to Goodreads…").\n` +
    `Format your answer clearly. Use bullet points or numbered lists where helpful.\n` +
    `Keep answers focused and under 300 words unless more detail is requested.\n\n` +
    `## Current Task\n${intentGuide[intent] ?? intentGuide[INTENTS.GENERAL]}` +
    catalogueSection
  );
}

// ── Convert our internal history to Gemini's contents format ─────────────────
// Gemini requires alternating user / model turns; role must be "user" or "model"
function buildGeminiContents(history, userMessage) {
  const contents = [];

  for (const msg of history.slice(-8)) { // keep last 8 turns
    const role = msg.role === "user" ? "user" : "model";
    contents.push({ role, parts: [{ text: msg.content }] });
  }

  contents.push({ role: "user", parts: [{ text: userMessage }] });
  return contents;
}

// ── Main streaming agent call ─────────────────────────────────────────────────
/**
 * @param {object}      params
 * @param {string}      params.userMessage
 * @param {object|null} params.bookContext   — resolved book object (optional)
 * @param {object[]}    params.history       — [{role, content}] prior turns
 * @yields {string}  text chunks as they stream in
 */
export async function* askBookAssistant({ userMessage, bookContext = null, history = [] }) {
  if (!API_KEY) {
    yield "⚠️ No Gemini API key found. Please add `VITE_GEMINI_API_KEY` to your `.env` file.\n\nGet a free key at https://aistudio.google.com/apikey";
    return;
  }

  const intent   = detectIntent(userMessage);
  const book     = resolveBook(userMessage, bookContext);
  const systemInstruction = buildSystemInstruction(intent, book);
  const contents = buildGeminiContents(history, userMessage);

  const ai = new GoogleGenAI({ apiKey: API_KEY });

  let stream;
  try {
    stream = await ai.models.generateContentStream({
      model: MODEL,
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
        maxOutputTokens: 800,
      },
    });
  } catch (err) {
    yield `⚠️ Gemini error: ${err.message}`;
    return;
  }

  try {
    for await (const chunk of stream) {
      const text = chunk.text;
      if (text) yield text;
    }
  } catch (err) {
    yield `\n⚠️ Stream interrupted: ${err.message}`;
  }
}
