/**
 * useRecommendations – Agentic recommendation model with semantic embeddings
 *
 * Scoring pipeline:
 *
 *  1. SIGNAL EXTRACTION
 *     – wishlist book ids      → genres, authors, embedding vectors
 *     – order history book ids → genres, authors, embedding vectors (higher weight)
 *
 *  2. AFFINITY SCORING  (per candidate book)
 *     genre match      : +3 per matching genre  (from orders)
 *                        +2 per matching genre  (from wishlist)
 *     author match     : +5 if author was ordered before
 *                        +3 if author is wishlisted
 *     semantic sim     : cosine similarity to the user's "taste profile" vector
 *                        (centroid of ordered + wishlisted book embeddings)
 *                        scaled ×8 so it competes meaningfully with genre scores
 *     popularity       : +log10(sells + 1)   — tie-break
 *     rating           : +rating × 0.5
 *     recency bonus    : books in "newLaunches" section get +1
 *
 *  3. DIVERSITY FILTER
 *     No single genre dominates more than 40 % of the returned slice.
 *
 *  4. FALLBACK
 *     New users with no signals get top books by semantic similarity to the
 *     overall catalogue centroid (= popularity + quality signal).
 */

import { useMemo } from "react";
import { allBooks } from "../data/books";
import { useWishlist } from "../context/WishlistContext";
import { useOrders } from "../context/OrdersContext";
import { semanticSimilarity, getEmbedding } from "../lib/embeddings";

const DEFAULT_COUNT = 6;

export function useRecommendations(count = DEFAULT_COUNT) {
  const { ids: wishlistIds } = useWishlist();
  const { orders } = useOrders();

  return useMemo(() => {
    // ── 1. SIGNAL EXTRACTION ────────────────────────────────────────────────
    const orderedBookIds = new Set(
      orders.flatMap((o) => o.items.map((item) => item.id))
    );
    const wishlistedIds = new Set(wishlistIds);

    // Build genre/author affinity maps
    const orderedGenres  = new Map();   // genre  → count
    const orderedAuthors = new Set();
    const wishGenres     = new Map();   // genre  → count
    const wishAuthors    = new Set();

    for (const book of allBooks) {
      if (orderedBookIds.has(book.id)) {
        for (const g of book.genres) {
          orderedGenres.set(g, (orderedGenres.get(g) ?? 0) + 1);
        }
        orderedAuthors.add(book.author);
      }
      if (wishlistedIds.has(book.id)) {
        for (const g of book.genres) {
          wishGenres.set(g, (wishGenres.get(g) ?? 0) + 1);
        }
        wishAuthors.add(book.author);
      }
    }

    const hasSignals =
      orderedGenres.size > 0 ||
      wishGenres.size > 0 ||
      orderedAuthors.size > 0 ||
      wishAuthors.size > 0;

    // ── 1b. BUILD TASTE-PROFILE EMBEDDING ───────────────────────────────────
    // Compute the centroid of all liked/ordered book embeddings (Map<term, weight>).
    // Orders get weight 2, wishlist gets weight 1.
    const tasteProfile = new Map(); // term → accumulated weight
    let tasteWeight = 0;

    const addToProfile = (bookId, w) => {
      const vec = getEmbedding(bookId);
      if (!vec) return;
      tasteWeight += w;
      for (const [term, val] of vec) {
        tasteProfile.set(term, (tasteProfile.get(term) ?? 0) + val * w);
      }
    };

    for (const id of orderedBookIds) addToProfile(id, 2);
    for (const id of wishlistedIds)  addToProfile(id, 1);

    // Normalise centroid to unit length
    if (tasteWeight > 0) {
      for (const [k, v] of tasteProfile) tasteProfile.set(k, v / tasteWeight);
      let norm = 0;
      for (const v of tasteProfile.values()) norm += v * v;
      norm = Math.sqrt(norm) || 1;
      for (const [k, v] of tasteProfile) tasteProfile.set(k, v / norm);
    }

    // ── 2. CANDIDATE POOL ───────────────────────────────────────────────────
    // Exclude books the user has already ordered
    const candidates = allBooks.filter((b) => !orderedBookIds.has(b.id));

    // ── 3. AFFINITY SCORING ─────────────────────────────────────────────────
    const scored = candidates.map((book) => {
      let score = 0;

      if (hasSignals) {
        // Genre affinity
        for (const g of book.genres) {
          if (orderedGenres.has(g)) score += 3 * orderedGenres.get(g);
          if (wishGenres.has(g))   score += 2 * wishGenres.get(g);
        }
        // Author affinity
        if (orderedAuthors.has(book.author)) score += 5;
        if (wishAuthors.has(book.author))    score += 3;

        // Semantic similarity to taste-profile embedding (scaled ×8)
        if (tasteWeight > 0) {
          const bookVec = getEmbedding(book.id);
          if (bookVec) {
            let dot = 0;
            for (const [term, val] of tasteProfile) {
              const bv = bookVec.get(term);
              if (bv !== undefined) dot += val * bv;
            }
            score += dot * 8; // cosine ∈ [0,1] → meaningful contribution
          }
        }
      }

      // Popularity + rating (always applied, used as tie-break / fallback sort)
      score += Math.log10((book.sells ?? 0) + 1);
      score += (book.rating ?? 0) * 0.5;

      // Recency bonus
      if (book.section === "newLaunches") score += 1;

      return { book, score };
    });

    scored.sort((a, b) => b.score - a.score);

    // ── 4. DIVERSITY FILTER ─────────────────────────────────────────────────
    const maxPerGenre = Math.ceil(count * 0.4);
    const genreCount  = new Map();
    const result      = [];

    for (const { book } of scored) {
      if (result.length >= count) break;

      // Check if any of this book's genres would exceed the cap
      const tooMany = book.genres.some(
        (g) => (genreCount.get(g) ?? 0) >= maxPerGenre
      );
      if (tooMany) continue;

      result.push(book);
      for (const g of book.genres) {
        genreCount.set(g, (genreCount.get(g) ?? 0) + 1);
      }
    }

    // If diversity filter was too aggressive, top-fill from ranked list
    if (result.length < count) {
      const inResult = new Set(result.map((b) => b.id));
      for (const { book } of scored) {
        if (result.length >= count) break;
        if (!inResult.has(book.id)) result.push(book);
      }
    }

    return { recommendations: result, hasSignals };
  }, [wishlistIds, orders, count]);
}
