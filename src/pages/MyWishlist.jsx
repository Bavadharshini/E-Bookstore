import { useNavigate, Link } from "react-router-dom";
import { Heart, ShoppingCart, BookOpen } from "lucide-react";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";
import { allBooks } from "../data/books";
import { usePincode, computeDeliveryDate } from "../context/PincodeContext";

export default function MyWishlist() {
  const { ids, toggle } = useWishlist();
  const { addToCart }   = useCart();
  const { location }    = usePincode();
  const navigate        = useNavigate();

  const books = allBooks.filter((b) => ids.includes(b.id));

  const handleAddToCart = (e, book) => {
    e.stopPropagation();
    addToCart(book);
    navigate("/cart");
  };

  const handleRemove = (e, id) => {
    e.stopPropagation();
    toggle(id);
  };

  return (
    <div className="flex-1 bg-[#0f0f1a] min-h-screen">
      {/* Breadcrumb */}
      <div className="max-w-screen-xl mx-auto px-4 py-3 text-xs text-blue-400 flex gap-1">
        <Link to="/" className="hover:underline">Home</Link>
        <span className="text-gray-600">/</span>
        <span className="text-gray-400">My Wishlist</span>
      </div>

      <div className="max-w-screen-xl mx-auto px-4 pb-12 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-white text-xl font-bold flex items-center gap-2">
              <Heart className="w-5 h-5 text-red-400 fill-red-400" />
              My Wishlist
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              {books.length} {books.length === 1 ? "book" : "books"} saved
            </p>
          </div>
        </div>

        {books.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
            <div className="w-16 h-16 rounded-full bg-[#1a1a2e] border border-[#2e2e4a] flex items-center justify-center">
              <Heart className="w-7 h-7 text-gray-600" />
            </div>
            <p className="text-white font-semibold text-sm">Your wishlist is empty</p>
            <p className="text-gray-500 text-xs max-w-xs">
              Tap the ♡ on any book to save it here for later.
            </p>
            <button
              onClick={() => navigate("/")}
              className="mt-2 bg-blue-600 hover:bg-blue-700 text-white text-sm px-5 py-2.5 rounded-lg transition-colors"
            >
              Browse Books
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {books.map((book) => {
              const deliveryLabel = location
                ? `By ${computeDeliveryDate(location.days + 2)}`
                : `Delivery by ${book.delivery}`;

              return (
                <div
                  key={book.id}
                  onClick={() => navigate(`/book/${book.id}`)}
                  className="relative bg-[#1a1a2e] border border-[#2e2e4a] hover:border-[#3e3e6a] rounded-xl p-4 cursor-pointer transition-colors group"
                >
                  {/* Remove from wishlist */}
                  <button
                    onClick={(e) => handleRemove(e, book.id)}
                    className="absolute top-3 right-3 text-red-400 hover:text-red-300 transition-colors"
                    aria-label="Remove from wishlist"
                  >
                    <Heart className="w-4 h-4 fill-current" />
                  </button>

                  <div className="flex gap-3">
                    <img
                      src={book.cover}
                      alt={book.title}
                      className="w-20 h-28 object-cover rounded flex-shrink-0 group-hover:opacity-90 transition-opacity"
                      style={{ background: book.coverBg }}
                    />
                    <div className="flex flex-col gap-1 min-w-0 pr-5">
                      <p className="text-white font-semibold text-sm line-clamp-2 leading-tight">{book.title}</p>
                      <p className="text-purple-400 text-xs">by {book.author}</p>
                      <p className="text-gray-400 text-xs line-clamp-2 mt-0.5">{book.description}</p>
                      <div className="flex gap-1 flex-wrap mt-0.5">
                        {book.genres.map((g) => (
                          <span key={g} className="text-purple-400 text-[10px]">{g}</span>
                        ))}
                      </div>
                      <div className="mt-auto pt-1">
                        <p className="text-white font-bold text-sm">₹{book.price}</p>
                        <p className={`text-[10px] mt-0.5 ${location ? "text-green-400 font-medium" : "text-gray-500"}`}>
                          {deliveryLabel}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Add to cart */}
                  <button
                    onClick={(e) => handleAddToCart(e, book)}
                    className="mt-3 w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs py-2 rounded-lg transition-colors"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    Add to Cart
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
