import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  ChevronRight,
  Package,
  Star,
  RefreshCw,
  ChevronLeft,
  XCircle,
  Clock,
  CheckCircle2,
  IndianRupee,
  Sparkles,
} from "lucide-react";
import { useOrders } from "../context/OrdersContext";
import { useCart } from "../context/CartContext";
import { allBooks } from "../data/books";
import { useRecommendations } from "../hooks/useRecommendations";

/** Returns true if order was placed within the last 48 hours and not yet cancelled. */
function isCancellable(order) {
  if (order.cancelledAt) return false;
  const placed = new Date(order.date).getTime();
  return Date.now() - placed < 48 * 60 * 60 * 1000;
}

/** Hours remaining in the 48-hr cancel window */
function hoursLeft(order) {
  const placed = new Date(order.date).getTime();
  const ms = 48 * 60 * 60 * 1000 - (Date.now() - placed);
  return Math.max(0, Math.ceil(ms / (60 * 60 * 1000)));
}

// ─── Static seed orders (shown when the user has no real history yet) ────────
const SEED_ORDERS = [
  {
    id: "seed-1",
    date: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(), // 8 days ago
    total: 748,
    items: [
      { ...allBooks.find((b) => b.id === 1), qty: 1 }, // The Art of Focus  – Non-fiction/Self Help
      { ...allBooks.find((b) => b.id === 4), qty: 1 }, // The Midnight Hour  – Fiction/Thriller
    ],
  },
  {
    id: "seed-2",
    date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(), // 20 days ago
    total: 1155,
    items: [
      { ...allBooks.find((b) => b.id === 5), qty: 1 }, // Beneath the Stars – Fiction/Love
      { ...allBooks.find((b) => b.id === 7), qty: 1 }, // Joy of Minimalism – Non-fiction/Self Help
      { ...allBooks.find((b) => b.id === 6), qty: 1 }, // The Final Frontier – Fiction/Thriller
    ],
  },
];

// ─── Small helpers ─────────────────────────────────────────────────────────
function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function StarRow({ value }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`w-3 h-3 ${i < value ? "text-yellow-400 fill-yellow-400" : "text-gray-600"}`}
        />
      ))}
    </div>
  );
}

// ─── Horizontal draggable scroll row ──────────────────────────────────────
function DraggableRow({ books }) {
  const rowRef = useRef(null);
  const drag   = useRef({ active: false, startX: 0, scrollLeft: 0 });
  const navigate = useNavigate();

  const onMouseDown = (e) => {
    drag.current = { active: true, startX: e.pageX - rowRef.current.offsetLeft, scrollLeft: rowRef.current.scrollLeft };
    rowRef.current.style.cursor = "grabbing";
  };
  const onMouseLeave = () => { drag.current.active = false; rowRef.current.style.cursor = "grab"; };
  const onMouseUp    = () => { drag.current.active = false; rowRef.current.style.cursor = "grab"; };
  const onMouseMove  = (e) => {
    if (!drag.current.active) return;
    e.preventDefault();
    const x = e.pageX - rowRef.current.offsetLeft;
    rowRef.current.scrollLeft = drag.current.scrollLeft - (x - drag.current.startX);
  };

  const scroll = (dir) => {
    rowRef.current.scrollBy({ left: dir * 220, behavior: "smooth" });
  };

  return (
    <div className="relative">
      {/* Left arrow */}
      <button
        onClick={() => scroll(-1)}
        className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-[#1a1a2e]/90 border border-[#2e2e4a] rounded-full p-1 text-gray-400 hover:text-white transition-colors -ml-3"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      {/* Scrollable track */}
      <div
        ref={rowRef}
        className="flex gap-3 overflow-x-auto pb-2 scroll-smooth select-none"
        style={{ cursor: "grab", scrollbarWidth: "none" }}
        onMouseDown={onMouseDown}
        onMouseLeave={onMouseLeave}
        onMouseUp={onMouseUp}
        onMouseMove={onMouseMove}
      >
        {books.map((book) => (
          <div
            key={book.id}
            onClick={() => navigate(`/book/${book.id}`)}
            className="flex-shrink-0 w-40 bg-[#1e1e32] hover:bg-[#252540] rounded-lg p-2.5 cursor-pointer transition-colors"
          >
            <img
              src={book.cover}
              alt={book.title}
              className="w-full h-28 object-cover rounded mb-2"
              style={{ background: book.coverBg }}
              draggable={false}
            />
            <p className="text-white text-xs font-semibold line-clamp-2 leading-tight">{book.title}</p>
            <p className="text-purple-400 text-[10px] mt-0.5">by {book.author}</p>
            <div className="flex gap-0.5 flex-wrap mt-0.5">
              {book.genres.slice(0, 2).map((g) => (
                <span key={g} className="text-blue-400 text-[9px]">{g}</span>
              ))}
            </div>
            <StarRow value={book.rating} />
            <p className="text-white font-bold text-xs mt-1">₹{book.price}</p>
          </div>
        ))}
      </div>

      {/* Right arrow */}
      <button
        onClick={() => scroll(1)}
        className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-[#1a1a2e]/90 border border-[#2e2e4a] rounded-full p-1 text-gray-400 hover:text-white transition-colors -mr-3"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      <style>{`div::-webkit-scrollbar{display:none}`}</style>
    </div>
  );
}

// ─── Order card ────────────────────────────────────────────────────────────
function OrderCard({ order }) {
  const { addToCart } = useCart();
  const { cancelOrder } = useOrders();
  const navigate = useNavigate();
  const [expanded, setExpanded]           = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [showRefundModal, setShowRefundModal] = useState(false);

  const cancellable = isCancellable(order);
  const cancelled   = !!order.cancelledAt;

  const handleBuyAgain = (item) => {
    addToCart({ ...item, qty: undefined });
    navigate("/cart");
  };

  const handleBuyAllAgain = () => {
    order.items.forEach((item) => addToCart({ ...item, qty: undefined }));
    navigate("/cart");
  };

  const handleCancelConfirm = () => {
    cancelOrder(order.id);
    setConfirmCancel(false);
    setShowRefundModal(true);
  };

  return (
    <>
    {/* ── Refund confirmation modal ─────────────────────────────────── */}
    {showRefundModal && (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <div className="bg-[#1e1e32] border border-[#2e2e4a] rounded-2xl w-full max-w-sm p-7 flex flex-col items-center text-center gap-4 shadow-2xl">
          {/* Icon */}
          <div className="w-14 h-14 rounded-full bg-green-900/40 border border-green-800/50 flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7 text-green-400" />
          </div>

          <div>
            <p className="text-white font-semibold text-base mb-1">Order Cancelled</p>
            <p className="text-gray-400 text-sm leading-relaxed">
              Your order{" "}
              <span className="text-white font-medium">
                #{String(order.id).slice(-6).toUpperCase()}
              </span>{" "}
              has been successfully cancelled.
            </p>
          </div>

          {/* Refund info box */}
          <div className="w-full bg-[#13131f] border border-[#2e2e4a] rounded-xl px-4 py-3 flex items-start gap-3">
            <IndianRupee className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
            <div className="text-left">
              <p className="text-white text-xs font-semibold">Refund of ₹{order.total}</p>
              <p className="text-gray-400 text-xs mt-0.5 leading-relaxed">
                Your refund will be credited to the original payment method within{" "}
                <span className="text-green-400 font-medium">2–3 business days</span>.
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowRefundModal(false)}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm py-2.5 rounded-lg transition-colors mt-1"
          >
            Got it
          </button>
        </div>
      </div>
    )}

    <div className={`bg-[#1a1a2e] border rounded-xl overflow-hidden ${cancelled ? "border-red-900/50 opacity-75" : "border-[#2e2e4a]"}`}>
      {/* Order header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 py-4 border-b border-[#2e2e4a]">
        <div className="flex items-center gap-3">
          <Package className={`w-4 h-4 flex-shrink-0 ${cancelled ? "text-red-400" : "text-purple-400"}`} />
          <div>
            <p className="text-white text-xs font-semibold">
              Order #{String(order.id).slice(-6).toUpperCase()}
            </p>
            <p className="text-gray-500 text-[11px]">Placed on {formatDate(order.date)}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {/* Status badge */}
          {cancelled ? (
            <span className="bg-red-900/40 text-red-400 text-[10px] font-medium px-2 py-0.5 rounded-full border border-red-800/50">
              Cancelled
            </span>
          ) : (
            <span className="bg-green-900/40 text-green-400 text-[10px] font-medium px-2 py-0.5 rounded-full border border-green-800/50">
              Delivered
            </span>
          )}

          <span className="text-white font-bold text-sm">₹{order.total}</span>

          {/* Cancel button — only within 48h */}
          {cancellable && (
            <button
              onClick={() => setConfirmCancel(true)}
              className="flex items-center gap-1.5 bg-red-900/40 hover:bg-red-800/60 border border-red-800/50 text-red-400 hover:text-red-300 text-xs px-3 py-1.5 rounded transition-colors"
            >
              <XCircle className="w-3 h-3" />
              Cancel
            </button>
          )}

          {/* Buy Again — hide for cancelled orders */}
          {!cancelled && (
            <button
              onClick={handleBuyAllAgain}
              className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs px-3 py-1.5 rounded transition-colors"
            >
              <RefreshCw className="w-3 h-3" />
              Buy All Again
            </button>
          )}

          <button
            onClick={() => setExpanded((v) => !v)}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <ChevronRight className={`w-4 h-4 transition-transform ${expanded ? "rotate-90" : ""}`} />
          </button>
        </div>
      </div>

      {/* Cancel confirmation strip */}
      {confirmCancel && (
        <div className="bg-red-950/40 border-b border-red-900/50 px-5 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-red-400 flex-shrink-0" />
            <p className="text-red-300 text-xs">
              Cancel this order? This action cannot be undone.{" "}
              <span className="text-gray-400">({hoursLeft(order)}h left in cancel window)</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCancelConfirm}
              className="bg-red-600 hover:bg-red-700 text-white text-xs px-4 py-1.5 rounded transition-colors"
            >
              Yes, Cancel Order
            </button>
            <button
              onClick={() => setConfirmCancel(false)}
              className="bg-[#252545] hover:bg-[#2e2e5a] text-gray-300 text-xs px-3 py-1.5 rounded transition-colors"
            >
              Keep Order
            </button>
          </div>
        </div>
      )}

      {/* Items (always shown — compact strip; full details on expand) */}
      <div className="px-5 py-4 space-y-3">
        {order.items.map((item) => (
          <div key={item.id} className="flex gap-3 items-start">
            {/* Cover */}
            <img
              src={item.cover}
              alt={item.title}
              onClick={() => navigate(`/book/${item.id}`)}
              className="w-14 h-20 object-cover rounded flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
              style={{ background: item.coverBg }}
            />
            {/* Info */}
            <div className="flex-1 min-w-0">
              <p
                onClick={() => navigate(`/book/${item.id}`)}
                className="text-white text-xs font-semibold line-clamp-1 cursor-pointer hover:text-blue-300 transition-colors"
              >
                {item.title}
              </p>
              <p className="text-purple-400 text-[11px]">by {item.author}</p>

              {expanded && (
                <>
                  <p className="text-gray-400 text-[11px] line-clamp-2 mt-0.5">{item.description}</p>
                  <p className="text-gray-500 text-[11px] mt-0.5">{item.format}</p>
                  <div className="flex gap-1 flex-wrap mt-0.5">
                    {item.genres.map((g) => (
                      <span key={g} className="text-blue-400 text-[10px]">{g}</span>
                    ))}
                  </div>
                  <StarRow value={item.rating} />
                </>
              )}

              <div className="flex items-center gap-3 mt-1 flex-wrap">
                <span className="text-white font-bold text-xs">₹{item.price}</span>
                <span className="text-gray-500 text-[10px]">Qty: {item.qty}</span>
                <button
                  onClick={() => handleBuyAgain(item)}
                  className="flex items-center gap-1 text-blue-400 hover:text-blue-300 text-[11px] transition-colors"
                >
                  <ShoppingCart className="w-3 h-3" />
                  Buy Again
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
    </>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────
export default function MyOrders() {
  const { orders } = useOrders();
  const navigate   = useNavigate();

  // Merge real orders with seed orders (seed shown only if no real orders)
  const displayOrders = orders.length > 0 ? orders : SEED_ORDERS;

  // Agentic recommendation model — same pipeline as the catalogue page
  const { recommendations, hasSignals } = useRecommendations(10);

  return (
    <div className="flex-1 bg-[#0f0f1a] min-h-screen">
      {/* Breadcrumb */}
      <div className="max-w-screen-xl mx-auto px-4 py-3 text-xs text-blue-400 flex gap-1 flex-wrap">
        <Link to="/" className="hover:underline">Home</Link>
        <span className="text-gray-600">/</span>
        <span className="text-gray-400">My Orders</span>
      </div>

      <div className="max-w-screen-xl mx-auto px-4 pb-12 space-y-8">
        {/* Heading */}
        <div>
          <h1 className="text-white text-xl font-bold">My Orders</h1>
          <p className="text-gray-500 text-sm mt-1">
            {displayOrders.length} order{displayOrders.length !== 1 ? "s" : ""} placed
          </p>
        </div>

        {/* Order cards */}
        {displayOrders.length === 0 ? (
          <div className="bg-[#1a1a2e] border border-[#2e2e4a] rounded-xl p-10 text-center">
            <Package className="w-10 h-10 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400 text-sm">You haven't placed any orders yet.</p>
            <button
              onClick={() => navigate("/")}
              className="mt-4 bg-blue-600 hover:bg-blue-700 text-white text-sm px-5 py-2 rounded transition-colors"
            >
              Start Shopping
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {displayOrders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        )}

        {/* Recommended based on your orders — powered by the agentic model */}
        {recommendations.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-white font-semibold text-base flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                  Recommended for You
                  {hasSignals && (
                    <span className="ml-1 text-[10px] font-normal text-purple-400 bg-purple-400/10 border border-purple-400/20 rounded-full px-2 py-0.5">
                      AI&nbsp;Picks
                    </span>
                  )}
                </h2>
                <p className="text-gray-500 text-xs mt-0.5">Based on your previous purchases</p>
              </div>
              <button
                onClick={() => navigate("/")}
                className="flex items-center gap-1 text-blue-400 hover:text-blue-300 text-xs transition-colors"
              >
                See more <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="bg-[#1a1a2e] border border-[#2e2e4a] rounded-xl p-4">
              <DraggableRow books={recommendations} />
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
