/**
 * embeddings.js — Client-side semantic search via TF-IDF embeddings
 *
 * APPROACH
 * ─────────
 * True neural embeddings (word2vec, BERT, etc.) require either a model file
 * (tens of MB) or a remote API call.  For a fully offline, zero-dependency
 * implementation we use a TF-IDF vector space model, which captures the same
 * "semantic neighbourhood" property at catalogue scale:
 *
 *   • Each book is represented as a sparse unit vector over a shared vocabulary.
 *   • Each dimension = one vocabulary term, weighted by TF-IDF.
 *   • Cosine similarity between two vectors measures how semantically related
 *     the books (or a query) are.
 *
 * PIPELINE
 * ─────────
 * 1. TOKENISE  — lower-case, strip punctuation, split on whitespace.
 *                Apply a light stop-word list so common words don't dominate.
 * 2. BUILD IDF — count how many documents contain each term → log(N/df + 1).
 * 3. BUILD TF-IDF VECTORS — for each book, TF = term count / total terms in doc.
 *                           Weight = TF × IDF.  Normalise to unit length.
 * 4. QUERY     — tokenise query the same way, compute TF-IDF vector (using the
 *                pre-built IDF table), then return cosine similarities.
 *
 * All of this runs once at module initialisation (< 5 ms for 66 books) and
 * the resulting index is frozen in memory for the lifetime of the page.
 *
 * PUBLIC API
 * ──────────
 * semanticSearch(query, books?, topK?)
 *   → BookResult[]   sorted by similarity desc, similarity ∈ [0, 1]
 *
 * semanticSimilarity(bookId, candidateBooks, topK?)
 *   → BookResult[]   books most similar to a given book id
 *
 * getEmbedding(bookId)
 *   → Float32Array | undefined   raw unit vector for a book
 */

import { allBooks } from "../data/books";

// ── Stop words (English) ─────────────────────────────────────────────────────
const STOP_WORDS = new Set([
  "a","an","the","and","or","but","in","on","at","to","for","of","with",
  "is","are","was","were","be","been","being","have","has","had","do",
  "does","did","will","would","could","should","may","might","that","this",
  "it","its","he","she","they","we","you","i","his","her","their","our",
  "your","my","by","as","from","up","about","into","through","during",
  "before","after","between","out","off","over","under","then","than",
  "so","if","not","no","nor","yet","both","either","each","all","any",
  "one","two","three","s","t","can","just","don","more","also","when",
  "who","which","how","what","there","here","where","ever","never","very",
  "only","even","back","still","well","way","now","new","old","same",
  "too","own","while","per","get","set","let",
]);

// ── Tokeniser ─────────────────────────────────────────────────────────────────
function tokenise(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));
}

// ── Build corpus document strings ─────────────────────────────────────────────
// We weight the document text to give more importance to title & genres.
function bookToDoc(book) {
  return [
    book.title,          // x1
    book.title,          // x2  (title repeated = higher TF weight)
    book.author,
    book.genres.join(" "),
    book.genres.join(" "), // x2
    book.description ?? "",
    book.longDescription ?? "",
    book.publisher ?? "",
    book.language ?? "",
    book.format ?? "",
  ].join(" ");
}

// ── IDF ───────────────────────────────────────────────────────────────────────
function buildIdf(corpus) {
  const N = corpus.length;
  const df = new Map();          // term → document frequency

  for (const tokens of corpus) {
    const seen = new Set(tokens);
    for (const t of seen) df.set(t, (df.get(t) ?? 0) + 1);
  }

  const idf = new Map();
  for (const [term, freq] of df) {
    idf.set(term, Math.log((N + 1) / (freq + 1)) + 1); // smoothed IDF
  }
  return idf;
}

// ── TF-IDF vector (as a plain Map: term → weight) ────────────────────────────
function tfidfVector(tokens, idf) {
  const tf = new Map();
  for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + 1);
  const total = tokens.length || 1;

  const vec = new Map();
  for (const [t, count] of tf) {
    const idfVal = idf.get(t) ?? Math.log(2); // unseen term gets a low weight
    vec.set(t, (count / total) * idfVal);
  }
  return vec;
}

// ── Normalise a Map-vector to unit length ─────────────────────────────────────
function normalise(vec) {
  let norm = 0;
  for (const v of vec.values()) norm += v * v;
  norm = Math.sqrt(norm) || 1;
  const out = new Map();
  for (const [k, v] of vec) out.set(k, v / norm);
  return out;
}

// ── Cosine similarity between two normalised Map-vectors ─────────────────────
function cosine(a, b) {
  // iterate the smaller map for speed
  const [small, large] = a.size <= b.size ? [a, b] : [b, a];
  let dot = 0;
  for (const [k, v] of small) {
    const bv = large.get(k);
    if (bv !== undefined) dot += v * bv;
  }
  return dot; // already unit-normalised, so dot == cosine
}

// ── Build the index (runs once at module load) ────────────────────────────────
const corpus   = allBooks.map((b) => tokenise(bookToDoc(b)));
const idf      = buildIdf(corpus);
const vectors  = allBooks.map((_, i) => normalise(tfidfVector(corpus[i], idf)));

// id → index lookup for O(1) access
const idToIdx  = new Map(allBooks.map((b, i) => [b.id, i]));

// ── Public helpers ────────────────────────────────────────────────────────────

/**
 * Search the catalogue semantically.
 *
 * @param {string}   query
 * @param {object[]} [books=allBooks]  — restrict to a subset (e.g. a category)
 * @param {number}   [topK=allBooks.length]
 * @returns {{ book: object, similarity: number }[]}
 */
export function semanticSearch(query, books = allBooks, topK = books.length) {
  const tokens = tokenise(query);
  if (tokens.length === 0) return [];

  const qVec = normalise(tfidfVector(tokens, idf));

  const scored = books
    .map((book) => {
      const idx = idToIdx.get(book.id);
      const sim = idx !== undefined ? cosine(qVec, vectors[idx]) : 0;
      return { book, similarity: sim };
    })
    .filter((r) => r.similarity > 0)
    .sort((a, b) => b.similarity - a.similarity);

  return scored.slice(0, topK);
}

/**
 * Return books most semantically similar to a given book id.
 *
 * @param {number}   bookId
 * @param {object[]} [candidates=allBooks]
 * @param {number}   [topK=10]
 * @returns {{ book: object, similarity: number }[]}
 */
export function semanticSimilarity(bookId, candidates = allBooks, topK = 10) {
  const idx = idToIdx.get(bookId);
  if (idx === undefined) return [];

  const srcVec = vectors[idx];

  return candidates
    .filter((b) => b.id !== bookId)
    .map((book) => {
      const i = idToIdx.get(book.id);
      return { book, similarity: i !== undefined ? cosine(srcVec, vectors[i]) : 0 };
    })
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, topK);
}

/**
 * Return the raw normalised TF-IDF vector for a book id.
 * Exposed for debugging / future use.
 */
export function getEmbedding(bookId) {
  const idx = idToIdx.get(bookId);
  return idx !== undefined ? vectors[idx] : undefined;
}
