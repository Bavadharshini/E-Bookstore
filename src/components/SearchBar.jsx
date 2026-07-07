import { useState, useRef, useEffect } from "react";
import { Search, ChevronDown, X } from "lucide-react";
import { allBooks } from "../data/books";
import { semanticSearch } from "../lib/embeddings";

// ─── helpers ────────────────────────────────────────────────────────────────
function priceInRange(price, range) {
  if (range === "All") return true;
  if (range === "Under ₹100")   return price < 100;
  if (range === "₹100–₹300")   return price >= 100 && price <= 300;
  if (range === "₹300–₹500")   return price >= 300 && price <= 500;
  if (range === "₹500+")       return price > 500;
  return true;
}

// Build unique publisher list from allBooks
const allPublishers = [...new Set(allBooks.map((b) => b.publisher))].sort();
const allAuthors    = [...new Set(allBooks.map((b) => b.author))].sort();

// ─── FilterDropdown (controlled) ─────────────────────────────────────────────
function FilterDropdown({ label, options, value, onChange }) {
  return (
    <div className="relative flex-1 min-w-[120px]">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none bg-[#1a1a2e] border border-[#2e2e4a] text-gray-300 text-xs rounded px-3 py-2 pr-7 focus:outline-none focus:border-blue-500 cursor-pointer"
      >
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-500 pointer-events-none" />
    </div>
  );
}

// ─── Main SearchBar ───────────────────────────────────────────────────────────
/**
 * Props received from CataloguePage:
 *   query, onQueryChange
 *   language, onLanguageChange
 *   format, onFormatChange
 *   priceRange, onPriceRangeChange
 *   sortBy, onSortByChange
 */
export default function SearchBar({
  query, onQueryChange,
  language, onLanguageChange,
  format, onFormatChange,
  priceRange, onPriceRangeChange,
  sortBy, onSortByChange,
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // ── Live autocomplete suggestions ────────────────────────────────────────
  const q = query.trim().toLowerCase();
  const suggestions = q.length < 1 ? [] : (() => {
    const seen = new Set();
    const results = [];

    // Exact / prefix book title matches first
    for (const b of allBooks) {
      if (b.title.toLowerCase().includes(q)) {
        const key = `book:${b.id}`;
        if (!seen.has(key)) { seen.add(key); results.push({ type: "book", label: b.title, sub: `by ${b.author}`, id: b.id }); }
      }
    }
    // Author matches
    for (const a of allAuthors) {
      if (a.toLowerCase().includes(q)) {
        const key = `author:${a}`;
        if (!seen.has(key)) { seen.add(key); results.push({ type: "author", label: a, sub: "Author" }); }
      }
    }
    // Publisher matches
    for (const p of allPublishers) {
      if (p.toLowerCase().includes(q)) {
        const key = `pub:${p}`;
        if (!seen.has(key)) { seen.add(key); results.push({ type: "publisher", label: p, sub: "Publisher" }); }
      }
    }
    return results.slice(0, 8);
  })();

  const handleSuggestionClick = (s) => {
    onQueryChange(s.label);
    setOpen(false);
  };

  const handleClear = () => { onQueryChange(""); setOpen(false); };

  return (
    <div className="flex flex-wrap items-center gap-2 px-4 py-3 bg-[#13131f] border-b border-[#2e2e4a]">

      {/* ── Search input with autocomplete ─────────────────────────────── */}
      <div className="relative flex-1 min-w-[200px]" ref={wrapRef}>
        <input
          type="text"
          value={query}
          placeholder="Search by title, author or publisher…"
          className="w-full bg-[#1a1a2e] border border-[#2e2e4a] text-gray-300 text-xs rounded px-3 py-2 pl-8 pr-7 focus:outline-none focus:border-blue-500 placeholder-gray-600"
          onChange={(e) => { onQueryChange(e.target.value); setOpen(true); }}
          onFocus={() => q.length > 0 && setOpen(true)}
        />
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500 pointer-events-none" />
        {query && (
          <button onClick={handleClear} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
            <X className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Dropdown */}
        {open && suggestions.length > 0 && (
          <ul className="absolute left-0 right-0 top-full mt-1 bg-[#1e1e32] border border-[#2e2e4a] rounded-lg shadow-xl z-50 overflow-hidden">
            {suggestions.map((s, i) => (
              <li
                key={i}
                onMouseDown={() => handleSuggestionClick(s)}
                className="flex items-center justify-between gap-2 px-3 py-2 cursor-pointer hover:bg-[#252545] transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-white text-xs truncate">{s.label}</p>
                  <p className="text-gray-500 text-[10px]">{s.sub}</p>
                </div>
                <span className={`text-[9px] px-1.5 py-0.5 rounded-full flex-shrink-0 font-medium ${
                  s.type === "book"      ? "bg-blue-900/60 text-blue-300" :
                  s.type === "author"   ? "bg-purple-900/60 text-purple-300" :
                                          "bg-green-900/60 text-green-300"
                }`}>
                  {s.type === "book" ? "Book" : s.type === "author" ? "Author" : "Publisher"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* ── Filters ──────────────────────────────────────────────────────── */}
      <FilterDropdown
        label="Language"
        options={["All", "English", "Hindi", "Tamil", "French", "Japanese"]}
        value={language}
        onChange={onLanguageChange}
      />
      <FilterDropdown
        label="Format"
        options={["All", "Paperback", "Hardcover", "Hard Cover", "eBook", "Audiobook"]}
        value={format}
        onChange={onFormatChange}
      />
      <FilterDropdown
        label="Price Range"
        options={["All", "Under ₹100", "₹100–₹300", "₹300–₹500", "₹500+"]}
        value={priceRange}
        onChange={onPriceRangeChange}
      />

      {/* ── Sort ─────────────────────────────────────────────────────────── */}
      <div className="relative flex-1 min-w-[130px]">
        <label className="text-gray-500 text-[10px] absolute -top-3.5 left-0">Sort by</label>
        <select
          value={sortBy}
          onChange={(e) => onSortByChange(e.target.value)}
          className="w-full appearance-none bg-[#1a1a2e] border border-[#2e2e4a] text-gray-300 text-xs rounded px-3 py-2 pr-7 focus:outline-none focus:border-blue-500 cursor-pointer"
        >
          <option value="relevance">Relevance</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
          <option value="newest">Newest First</option>
        </select>
        <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-500 pointer-events-none" />
      </div>
    </div>
  );
}

// ─── Exported filter engine (used by CataloguePage) ──────────────────────────
/**
 * Hybrid search: keyword + semantic (TF-IDF cosine similarity).
 *
 * When a text query is present:
 *  1. Run the strict keyword filter first (exact substring match on title/author/publisher).
 *  2. Also run a semantic search over the same `books` pool.
 *  3. Merge: keyword hits keep their order but each book gets a semantic
 *     similarity score as a secondary sort key when sortBy === "relevance".
 *  4. Any semantic-only matches (similarity > threshold, not in keyword hits)
 *     are appended after the keyword hits — labelled as "semantic" so the
 *     caller can optionally distinguish them.
 *
 * When there is no text query (filter-only mode), the function behaves
 * exactly as before — no semantic overhead.
 */
export function applyFilters(books, { query, language, format, priceRange, sortBy }) {
  const q = query.trim().toLowerCase();

  // ── Step 1: hard attribute filters (language / format / price) ──────────
  const attrFiltered = books.filter((b) => {
    if (language !== "All" && b.language !== language) return false;
    if (format   !== "All" && b.format   !== format)   return false;
    if (!priceInRange(b.price, priceRange))             return false;
    return true;
  });

  if (!q) {
    // No text query — apply sort only
    return applySortOnly(attrFiltered, sortBy);
  }

  // ── Step 2: keyword match ─────────────────────────────────────────────────
  const keywordHits = new Set(
    attrFiltered
      .filter((b) =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.publisher.toLowerCase().includes(q)
      )
      .map((b) => b.id)
  );

  // ── Step 3: semantic search over the attribute-filtered pool ─────────────
  const SEMANTIC_THRESHOLD = 0.05;
  const semResults = semanticSearch(query, attrFiltered);
  const simMap = new Map(semResults.map(({ book, similarity }) => [book.id, similarity]));

  // ── Step 4: merge ─────────────────────────────────────────────────────────
  // Primary set: all books that pass keyword OR semantic threshold
  const inResult = new Set();
  const result   = [];

  // Keyword hits first (preserving their relative order), augmented with sim score
  for (const b of attrFiltered) {
    if (keywordHits.has(b.id)) {
      result.push({ ...b, _similarity: simMap.get(b.id) ?? 0, _keywordHit: true });
      inResult.add(b.id);
    }
  }

  // Semantic-only additions (above threshold, not already in keyword hits)
  for (const { book, similarity } of semResults) {
    if (!inResult.has(book.id) && similarity >= SEMANTIC_THRESHOLD) {
      result.push({ ...book, _similarity: similarity, _keywordHit: false });
      inResult.add(book.id);
    }
  }

  // ── Step 5: sort ──────────────────────────────────────────────────────────
  if (sortBy === "relevance") {
    // Keyword hits ranked above semantic-only; within each group, rank by similarity desc
    result.sort((a, b) => {
      if (a._keywordHit !== b._keywordHit) return a._keywordHit ? -1 : 1;
      return b._similarity - a._similarity;
    });
  } else {
    applySortMutate(result, sortBy);
  }

  return result;
}

function applySortOnly(books, sortBy) {
  if (sortBy === "price_asc")  return [...books].sort((a, b) => a.price - b.price);
  if (sortBy === "price_desc") return [...books].sort((a, b) => b.price - a.price);
  if (sortBy === "rating")     return [...books].sort((a, b) => b.rating - a.rating);
  if (sortBy === "newest")     return [...books].sort((a, b) => b.id - a.id);
  return books;
}

function applySortMutate(arr, sortBy) {
  if (sortBy === "price_asc")  arr.sort((a, b) => a.price - b.price);
  if (sortBy === "price_desc") arr.sort((a, b) => b.price - a.price);
  if (sortBy === "rating")     arr.sort((a, b) => b.rating - a.rating);
  if (sortBy === "newest")     arr.sort((a, b) => b.id - a.id);
}

// ─── Suggestion engine (books to show when query returns zero results) ────────
/**
 * Uses semantic search to find the most similar books when the keyword
 * search returns nothing — far more accurate than the old genre-heuristic.
 */
export function getSuggestions(query) {
  if (!query.trim()) return [];
  // Return up to 6 books ranked by semantic similarity
  return semanticSearch(query, allBooks, 6).map(({ book }) => book);
}
