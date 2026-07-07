import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { PenLine, ChevronRight, BookOpen, Star, ArrowLeft } from "lucide-react";
import { allBooks } from "../data/books";

// ─── Build unique author list with stats ─────────────────────────────────────
const authorMap = {};
for (const book of allBooks) {
  if (!authorMap[book.author]) {
    authorMap[book.author] = { name: book.author, books: [] };
  }
  authorMap[book.author].books.push(book);
}
const authors = Object.values(authorMap).sort((a, b) => a.name.localeCompare(b.name));

// ─── Small star row ───────────────────────────────────────────────────────────
function StarRow({ value }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`w-3 h-3 ${i < value ? "text-yellow-400 fill-yellow-400" : "text-gray-700"}`}
        />
      ))}
    </div>
  );
}

// ─── Author card (left panel list) ───────────────────────────────────────────
function AuthorListItem({ author, active, onClick }) {
  const avgRating = (
    author.books.reduce((s, b) => s + b.rating, 0) / author.books.length
  ).toFixed(1);

  return (
    <button
      onClick={onClick}
      className={`w-full text-left flex items-center gap-3 px-4 py-3 transition-colors border-b border-[#2e2e4a] last:border-0
        ${active
          ? "bg-[#1e1e38] border-l-2 border-l-blue-500"
          : "hover:bg-white/5"
        }`}
    >
      {/* Avatar initial */}
      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
        {author.name.charAt(0)}
      </div>
      <div className="min-w-0 flex-1">
        <p className={`text-sm font-medium truncate ${active ? "text-white" : "text-gray-300"}`}>
          {author.name}
        </p>
        <p className="text-gray-500 text-[11px]">
          {author.books.length} book{author.books.length !== 1 ? "s" : ""} · ★ {avgRating}
        </p>
      </div>
      <ChevronRight className={`w-3.5 h-3.5 flex-shrink-0 ${active ? "text-blue-400" : "text-gray-600"}`} />
    </button>
  );
}

// ─── Author detail panel ──────────────────────────────────────────────────────
function AuthorDetail({ author, onBack }) {
  const navigate = useNavigate();
  const avgRating = (
    author.books.reduce((s, b) => s + b.rating, 0) / author.books.length
  ).toFixed(1);
  const totalSells = author.books.reduce((s, b) => s + b.sells, 0);
  const genres = [...new Set(author.books.flatMap((b) => b.genres))];

  return (
    <div className="flex-1 min-w-0 overflow-y-auto">
      {/* Back button (mobile only) */}
      {onBack && (
        <button
          onClick={onBack}
          className="md:hidden flex items-center gap-1.5 text-blue-400 text-xs px-4 pt-4 pb-2 hover:text-blue-300 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          All Writers
        </button>
      )}

      {/* Author hero */}
      <div className="bg-[#1a1a2e] border-b border-[#2e2e4a] px-6 py-6 flex items-center gap-5">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
          {author.name.charAt(0)}
        </div>
        <div>
          <h2 className="text-white text-lg font-bold">{author.name}</h2>
          <div className="flex flex-wrap gap-3 mt-1 text-xs text-gray-400">
            <span>{author.books.length} book{author.books.length !== 1 ? "s" : ""}</span>
            <span>·</span>
            <span className="flex items-center gap-1">
              <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
              {avgRating} avg
            </span>
            <span>·</span>
            <span>{totalSells.toLocaleString()} copies sold</span>
          </div>
          <div className="flex flex-wrap gap-1 mt-2">
            {genres.map((g) => (
              <span key={g} className="text-[10px] bg-[#252545] border border-[#3e3e6a] text-blue-300 px-1.5 py-0.5 rounded">
                {g}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Book list */}
      <div className="p-5 space-y-3">
        <h3 className="text-gray-400 text-xs font-semibold uppercase tracking-widest mb-4">
          Books by {author.name}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {author.books.map((book) => (
            <div
              key={book.id}
              onClick={() => navigate(`/book/${book.id}`)}
              className="flex gap-3 bg-[#1e1e32] hover:bg-[#252540] rounded-xl p-3 cursor-pointer transition-colors group"
            >
              <img
                src={book.cover}
                alt={book.title}
                className="w-16 h-22 object-cover rounded flex-shrink-0 group-hover:opacity-90 transition-opacity"
                style={{ background: book.coverBg, height: "88px" }}
              />
              <div className="flex flex-col gap-0.5 min-w-0">
                <p className="text-white text-xs font-semibold line-clamp-2 leading-tight">{book.title}</p>
                <p className="text-gray-400 text-[11px] line-clamp-2 mt-0.5">{book.description}</p>
                <p className="text-gray-500 text-[10px]">{book.format}</p>
                <StarRow value={book.rating} />
                <div className="mt-auto flex items-center justify-between pt-1">
                  <span className="text-white font-bold text-xs">₹{book.price}</span>
                  <span className="text-gray-600 text-[10px]">{book.sells} sold</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function MyWriters() {
  const [selected, setSelected] = useState(authors[0] ?? null);
  const [mobileView, setMobileView] = useState("list"); // "list" | "detail"

  const handleSelect = (author) => {
    setSelected(author);
    setMobileView("detail");
  };

  return (
    <div className="flex-1 bg-[#0f0f1a] min-h-screen flex flex-col">
      {/* Breadcrumb */}
      <div className="max-w-screen-xl w-full mx-auto px-4 py-3 text-xs text-blue-400 flex gap-1">
        <Link to="/" className="hover:underline">Home</Link>
        <span className="text-gray-600">/</span>
        <span className="text-gray-400">My Writers</span>
      </div>

      {/* Heading */}
      <div className="max-w-screen-xl w-full mx-auto px-4 pb-3">
        <h1 className="text-white text-xl font-bold flex items-center gap-2">
          <PenLine className="w-5 h-5 text-purple-400" />
          My Writers
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          {authors.length} authors across the catalogue
        </p>
      </div>

      {/* Two-panel layout */}
      <div className="max-w-screen-xl w-full mx-auto flex-1 flex border border-[#2e2e4a] rounded-xl overflow-hidden mx-4 mb-8" style={{ maxWidth: "calc(1280px - 2rem)", margin: "0 1rem 2rem" }}>

        {/* Left: author list */}
        <aside
          className={`w-full md:w-72 flex-shrink-0 bg-[#13131f] border-r border-[#2e2e4a] overflow-y-auto
            ${mobileView === "detail" ? "hidden md:block" : "block"}`}
        >
          <div className="px-4 py-3 border-b border-[#2e2e4a]">
            <p className="text-gray-500 text-[11px] uppercase font-semibold tracking-widest">
              Authors ({authors.length})
            </p>
          </div>
          {authors.map((a) => (
            <AuthorListItem
              key={a.name}
              author={a}
              active={selected?.name === a.name}
              onClick={() => handleSelect(a)}
            />
          ))}
        </aside>

        {/* Right: author detail */}
        <div
          className={`flex-1 min-w-0 bg-[#0f0f1a]
            ${mobileView === "list" ? "hidden md:flex" : "flex"} flex-col`}
        >
          {selected ? (
            <AuthorDetail
              author={selected}
              onBack={() => setMobileView("list")}
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center p-8">
              <BookOpen className="w-10 h-10 text-gray-600" />
              <p className="text-gray-500 text-sm">Select an author to see their books</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
