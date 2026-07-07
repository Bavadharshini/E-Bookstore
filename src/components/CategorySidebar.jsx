import { useState } from "react";
import { categories } from "../data/books";

export default function CategorySidebar({ active, onSelect }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="md:hidden w-full text-left px-4 py-2 bg-[#1a1a2e] text-gray-300 border-b border-[#2e2e4a] text-sm flex justify-between items-center"
        onClick={() => setOpen((v) => !v)}
      >
        <span>Categories: <strong className="text-white">{active}</strong></span>
        <span className="text-gray-500">{open ? "▲" : "▼"}</span>
      </button>

      {/* Sidebar list */}
      <aside
        className={`
          bg-[#13131f] border-r border-[#2e2e4a] w-48 flex-shrink-0
          md:block md:static
          ${open ? "block" : "hidden"}
          md:min-h-0 overflow-y-auto
        `}
      >
        <ul className="py-2">
          {categories.map((cat) => (
            <li key={cat}>
              <button
                onClick={() => { onSelect(cat); setOpen(false); }}
                className={`w-full text-left px-4 py-1.5 text-sm transition-colors
                  ${active === cat
                    ? "bg-blue-600 text-white font-medium border-l-2 border-blue-400"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                  }`}
              >
                {cat}
              </button>
            </li>
          ))}
        </ul>
      </aside>
    </>
  );
}
