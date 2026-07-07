import { useNavigate } from "react-router-dom";
import { Heart } from "lucide-react";
import { useWishlist } from "../context/WishlistContext";
import { usePincode, computeDeliveryDate } from "../context/PincodeContext";

export default function BookCard({ book }) {
  const { title, author, description, format, genres, price, delivery, cover, coverBg, id } = book;
  const navigate = useNavigate();
  const { toggle, isWishlisted } = useWishlist();
  const { location } = usePincode();
  const wishlisted = isWishlisted(id);

  // If a pincode location is set, compute a fresh delivery date based on zone days.
  // The base static delivery string (e.g. "Mon, 21 Jul") is replaced with the
  // pincode-aware date so every card reflects the user's location.
  const deliveryLabel = location
    ? `By ${computeDeliveryDate(location.days + 2)}`
    : `Delivery by ${delivery}`;

  const handleHeart = (e) => {
    e.stopPropagation(); // don't navigate to book detail
    toggle(id);
  };

  return (
    <div
      onClick={() => navigate(`/book/${id}`)}
      className="relative flex gap-3 bg-[#1e1e32] hover:bg-[#252540] transition-colors rounded-lg p-3 cursor-pointer group"
    >
      {/* Heart / Wishlist button */}
      <button
        onClick={handleHeart}
        aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        className={`absolute top-2.5 right-2.5 z-10 p-1 rounded-full transition-colors
          ${wishlisted
            ? "text-red-400 hover:text-red-300"
            : "text-gray-600 hover:text-red-400"
          }`}
      >
        <Heart
          className="w-4 h-4"
          fill={wishlisted ? "currentColor" : "none"}
          strokeWidth={2}
        />
      </button>

      {/* Cover */}
      <div className="flex-shrink-0 w-[88px] h-[124px] rounded overflow-hidden" style={{ background: coverBg }}>
        <img
          src={cover}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>

      {/* Info */}
      <div className="flex flex-col gap-1 min-w-0 pr-5">
        <h3 className="text-white font-semibold text-sm leading-tight line-clamp-2">
          {title}
        </h3>
        <p className="text-purple-400 text-xs">by {author}</p>
        <p className="text-gray-400 text-xs leading-relaxed line-clamp-2 mt-0.5">
          {description}
        </p>
        <p className="text-gray-500 text-xs mt-0.5">{format}</p>
        <div className="flex flex-wrap gap-1 mt-0.5">
          {genres.map((g) => (
            <span key={g} className="text-purple-400 text-[10px]">{g}</span>
          ))}
        </div>
        <div className="mt-auto pt-1 flex items-center justify-between gap-2">
          <span className="text-white font-bold text-sm">₹{price}</span>
          <span className={`text-[10px] ${location ? "text-green-400 font-medium" : "text-gray-500"}`}>
            {deliveryLabel}
          </span>
        </div>
      </div>
    </div>
  );
}
