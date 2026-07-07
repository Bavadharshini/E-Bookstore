import { useState } from "react";
import BookCard from "./BookCard";
import { BookOpen, ChevronLeft, ChevronRight } from "lucide-react";

const PAGE_SIZE = 12;

export default function BookSection({ title, sectionId, books, emptyMessage, paginate = false }) {
  const [page, setPage] = useState(1);

  // Reset to page 1 whenever the books list changes (new filter / category)
  const totalPages = paginate ? Math.ceil(books.length / PAGE_SIZE) : 1;
  const visibleBooks = paginate
    ? books.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
    : books;

  const goTo = (p) => {
    setPage(p);
    // Scroll the section heading into view smoothly
    document.getElementById(`section-${sectionId ?? title}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section className="mb-6" id={`section-${sectionId ?? title}`}>
      {/* Header row */}
      <div className="flex items-center justify-between mb-3 px-1">
        <h2 className="text-white font-semibold text-base">{title}</h2>
        {paginate && books.length > 0 && (
          <span className="text-gray-500 text-xs">
            {books.length} book{books.length !== 1 ? "s" : ""}
            {totalPages > 1 && ` · page ${page} of ${totalPages}`}
          </span>
        )}
      </div>

      {books.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center gap-3">
          <BookOpen className="w-10 h-10 text-gray-600" />
          <p className="text-gray-500 text-sm">
            {emptyMessage ?? "No books available."}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {visibleBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>

          {/* Pagination — only shown when paginate=true and more than one page */}
          {paginate && totalPages > 1 && (
            <div className="flex items-center justify-between mt-5 pt-4 border-t border-[#2e2e4a]">
              <p className="text-gray-500 text-xs">
                Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, books.length)} of {books.length}
              </p>
              <div className="flex items-center gap-1">
                {/* Prev */}
                <button
                  onClick={() => goTo(page - 1)}
                  disabled={page === 1}
                  className="p-1.5 rounded bg-[#1a1a2e] border border-[#2e2e4a] text-gray-400 hover:text-white disabled:opacity-30 transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>

                {/* Page numbers — show at most 7 buttons with ellipsis */}
                {(() => {
                  const btns = [];
                  const range = (from, to) => {
                    for (let i = from; i <= to; i++) btns.push(i);
                  };
                  if (totalPages <= 7) {
                    range(1, totalPages);
                  } else if (page <= 4) {
                    range(1, 5); btns.push("…"); btns.push(totalPages);
                  } else if (page >= totalPages - 3) {
                    btns.push(1); btns.push("…"); range(totalPages - 4, totalPages);
                  } else {
                    btns.push(1); btns.push("…"); range(page - 1, page + 1); btns.push("…"); btns.push(totalPages);
                  }
                  return btns.map((b, i) =>
                    b === "…" ? (
                      <span key={`ellipsis-${i}`} className="w-7 text-center text-gray-600 text-xs select-none">…</span>
                    ) : (
                      <button
                        key={b}
                        onClick={() => goTo(b)}
                        className={`w-7 h-7 rounded text-xs font-medium transition-colors ${
                          page === b
                            ? "bg-blue-600 text-white border border-blue-600"
                            : "bg-[#1a1a2e] border border-[#2e2e4a] text-gray-400 hover:text-white"
                        }`}
                      >
                        {b}
                      </button>
                    )
                  );
                })()}

                {/* Next */}
                <button
                  onClick={() => goTo(page + 1)}
                  disabled={page === totalPages}
                  className="p-1.5 rounded bg-[#1a1a2e] border border-[#2e2e4a] text-gray-400 hover:text-white disabled:opacity-30 transition-colors"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
