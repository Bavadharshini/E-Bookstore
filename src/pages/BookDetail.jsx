import { useParams, Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { ShoppingCart as CartIcon, BookmarkPlus, Star } from "lucide-react";
import { allBooks } from "../data/books";
import { useCart } from "../context/CartContext";

function StarRating({ value, max = 5, interactive = false, onChange }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: max }).map((_, i) => (
        <Star
          key={i}
          className={`w-4 h-4 ${i < value ? "text-yellow-400 fill-yellow-400" : "text-gray-600"} ${interactive ? "cursor-pointer" : ""}`}
          onClick={() => interactive && onChange && onChange(i + 1)}
        />
      ))}
    </div>
  );
}

const relatedBooks = allBooks.filter((b) => b.id <= 3);

export default function BookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const book = allBooks.find((b) => b.id === Number(id));
  const { addToCart } = useCart();
  const [review, setReview] = useState("");
  const [userRating, setUserRating] = useState(0);

  if (!book) return (
    <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
      Book not found. <Link to="/" className="ml-2 text-blue-400 underline">Go back</Link>
    </div>
  );

  const handleAddToCart = () => {
    addToCart(book);
    navigate("/cart");
  };

  return (
    <div className="flex-1 bg-[#0f0f1a] min-h-screen">
      {/* Breadcrumb */}
      <div className="max-w-screen-xl mx-auto px-4 py-3 text-xs text-blue-400 flex gap-1 flex-wrap">
        <Link to="/" className="hover:underline">Home</Link>
        <span className="text-gray-600">/</span>
        <span className="text-blue-400 hover:underline cursor-pointer">{book.genres[0]}</span>
        <span className="text-gray-600">/</span>
        <span className="text-gray-400">{book.genres[1] || book.genres[0]}</span>
      </div>

      <div className="max-w-screen-xl mx-auto px-4 pb-10 grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8">
        {/* Left column */}
        <div>
          {/* Book hero */}
          <div className="flex flex-col sm:flex-row gap-6 mb-8">
            {/* Covers */}
            <div className="flex gap-3 flex-shrink-0">
              <img
                src={book.cover}
                alt={book.title}
                className="w-36 h-48 object-cover rounded-lg shadow-lg"
                style={{ background: book.coverBg }}
              />
              <div className="hidden sm:flex flex-col gap-1 text-xs text-gray-500 bg-[#1a1a2e] rounded-lg p-3 max-w-[170px]">
                <p className="text-gray-300 text-[11px] italic mb-1">"A refreshing path to clarity in a cluttered world."</p>
                <p className="text-gray-400 text-[11px]">Discover how less can truly be more.</p>
                <p className="mt-2 text-gray-400 text-[11px] line-clamp-6">{book.longDescription}</p>
              </div>
            </div>

            {/* Info */}
            <div className="flex flex-col gap-2">
              <h1 className="text-white text-xl font-bold leading-tight">{book.title}</h1>
              <p className="text-sm text-gray-400">
                by <Link to="#" className="text-blue-400 hover:underline">{book.author}</Link>
              </p>
              <p className="text-gray-300 text-sm">{book.description}</p>
              <p className="text-gray-400 text-xs">
                Published by:{" "}
                <Link to="#" className="text-blue-400 hover:underline">{book.publisher}</Link>
              </p>
              <p className="text-gray-400 text-xs">{book.format}</p>
              <div className="flex gap-2 flex-wrap">
                {book.genres.map((g) => (
                  <Link key={g} to="#" className="text-blue-400 text-xs hover:underline">{g}</Link>
                ))}
              </div>
              <p className="text-white text-2xl font-bold mt-2">₹{book.price}</p>
              <p className="text-gray-500 text-xs">Delivery by <span className="text-gray-300">{book.delivery}</span></p>

              {/* Actions */}
              <div className="flex gap-3 mt-3 flex-wrap">
                <button
                  onClick={handleAddToCart}
                  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm px-5 py-2 rounded transition-colors"
                >
                  <CartIcon className="w-4 h-4" /> Add to Cart
                </button>
                <button className="flex items-center gap-2 bg-[#1e1e32] hover:bg-[#252545] border border-[#2e2e4a] text-gray-300 text-sm px-5 py-2 rounded transition-colors">
                  <BookmarkPlus className="w-4 h-4" /> Add to Wishlist
                </button>
              </div>

              {/* Meta row */}
              <div className="flex gap-6 mt-4 text-xs text-gray-400 flex-wrap">
                <div>
                  <p className="text-gray-600 mb-0.5">Language</p>
                  <p className="text-blue-400">{book.language}</p>
                </div>
                <div>
                  <p className="text-gray-600 mb-0.5">Rating</p>
                  <StarRating value={book.rating} />
                </div>
                <div>
                  <p className="text-gray-600 mb-0.5">Sells</p>
                  <p className="text-gray-300">{book.sells} copies sold</p>
                </div>
              </div>
            </div>
          </div>

          {/* About the writer */}
          <div className="mb-8">
            <h2 className="text-white font-semibold text-sm mb-4">About the writer</h2>
            <div className="flex gap-4 bg-[#1a1a2e] rounded-lg p-4">
              <div className="w-14 h-14 rounded-full bg-gray-600 flex-shrink-0 overflow-hidden">
                <img
                  src={`https://placehold.co/56x56/4a5568/ffffff?text=${book.author.charAt(0)}`}
                  alt={book.author}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <p className="text-white font-medium text-sm">{book.author}</p>
                <p className="text-gray-400 text-xs mt-1 leading-relaxed">
                  {book.author} is a writer, minimalist, and productivity coach based in San Francisco. With a passion for intentional living, they have dedicated their career to helping individuals simplify their lives — one habit, one space, and one thought at a time.
                </p>
              </div>
            </div>
          </div>

          {/* Reviews */}
          <div>
            <h2 className="text-white font-semibold text-sm mb-4">Reviews</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Leave review form */}
              <div>
                <p className="text-gray-500 text-xs mb-1">Leave Your Review <span className="float-right">{review.length}/100</span></p>
                <textarea
                  className="w-full bg-[#1a1a2e] border border-[#2e2e4a] rounded text-gray-300 text-xs p-3 h-28 resize-none focus:outline-none focus:border-blue-500 placeholder-gray-600"
                  placeholder="Placeholder text"
                  maxLength={100}
                  value={review}
                  onChange={(e) => setReview(e.target.value)}
                />
                <div className="flex items-center justify-between mt-2">
                  <StarRating value={userRating} interactive onChange={setUserRating} />
                  <button className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-4 py-1.5 rounded flex items-center gap-1 transition-colors">
                    Submit →
                  </button>
                </div>
              </div>

              {/* Sample review */}
              <div className="bg-[#1a1a2e] rounded-lg p-4">
                <p className="text-white text-sm font-medium mb-1">John Smith</p>
                <p className="text-gray-400 text-xs leading-relaxed mb-3">
                  The accordion component delivers large amounts of content in a small space through progressive disclosure. The user gets key details about the underlying content and can choose to expand that content within the constraints of the accordion.
                </p>
                <StarRating value={5} />
              </div>
            </div>
          </div>
        </div>

        {/* Right column — Related Reads */}
        <aside>
          <h2 className="text-white font-semibold text-sm mb-4">Related Reads</h2>
          <div className="flex flex-col gap-3">
            {relatedBooks.filter(b => b.id !== book.id).slice(0, 3).map((rb) => (
              <Link
                key={rb.id}
                to={`/book/${rb.id}`}
                className="flex gap-3 bg-[#1a1a2e] hover:bg-[#1e1e38] rounded-lg p-2 transition-colors"
              >
                <img src={rb.cover} alt={rb.title} className="w-16 h-20 object-cover rounded flex-shrink-0" style={{ background: rb.coverBg }} />
                <div className="min-w-0">
                  <p className="text-white text-xs font-semibold line-clamp-2">{rb.title}</p>
                  <p className="text-blue-400 text-[11px]">by {rb.author}</p>
                  <p className="text-gray-500 text-[11px] line-clamp-2 mt-0.5">{rb.description}</p>
                  <p className="text-gray-500 text-[11px]">{rb.format}</p>
                  <div className="flex gap-1 flex-wrap">
                    {rb.genres.map(g => <span key={g} className="text-blue-400 text-[10px]">{g}</span>)}
                  </div>
                  <p className="text-white font-bold text-xs mt-1">₹{rb.price}</p>
                  <p className="text-gray-600 text-[10px]">Delivery by {rb.delivery}</p>
                </div>
              </Link>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
