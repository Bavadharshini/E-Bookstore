import { useNavigate } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useOrders } from "../context/OrdersContext";
import { useEffect, useRef } from "react";

export default function OrderSuccess() {
  const { items, subtotal, clearCart } = useCart();
  const { placeOrder } = useOrders();
  const navigate = useNavigate();
  const savedRef = useRef(false);

  // Snapshot before the effect clears the cart
  const purchased = [...items];
  const total = Math.round(subtotal * 1.12); // subtotal + 12% tax

  useEffect(() => {
    if (savedRef.current) return; // run once even in StrictMode double-invoke
    savedRef.current = true;
    placeOrder(purchased, total);
    clearCart();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex-1 relative min-h-screen bg-[#1a3a5c] overflow-hidden flex items-center justify-center p-4">
      {/* Decorative blobs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-4 right-8 w-20 h-20 rounded-full bg-orange-400 opacity-60" />
        <div className="absolute top-1/3 left-8 w-14 h-14 rounded-full bg-teal-500 opacity-40" />
        <div className="absolute bottom-16 left-1/4 w-10 h-10 rounded bg-yellow-400 opacity-50 rotate-12" />
        <div className="absolute bottom-8 right-1/3 w-8 h-8 rounded bg-red-400 opacity-50 rotate-45" />
        <div className="absolute top-1/4 left-1/2 w-6 h-6 rounded bg-yellow-300 opacity-60 rotate-12" />
        <svg className="absolute bottom-20 left-4 opacity-30" width="120" height="40" viewBox="0 0 120 40">
          <path d="M0 20 Q30 0 60 20 Q90 40 120 20" stroke="#c0a060" strokeWidth="2" fill="none"/>
        </svg>
      </div>

      {/* Success card */}
      <div className="relative z-10 bg-[#1e1e2e] rounded-xl w-full max-w-xl p-8 shadow-2xl text-center">
        <div className="flex justify-center mb-4">
          <CheckCircle2 className="w-14 h-14 text-green-500" />
        </div>

        <h2 className="text-white font-semibold text-base mb-6 leading-snug">
          Your purchase of the<br />following reads is successful
        </h2>

        {/* Purchased books */}
        <div className="flex flex-wrap justify-center gap-4 mb-8">
          {purchased.length > 0 ? purchased.map((item) => (
            <div key={item.id} className="flex gap-3 text-left max-w-[220px]">
              <img
                src={item.cover}
                alt={item.title}
                className="w-20 h-28 object-cover rounded flex-shrink-0"
                style={{ background: item.coverBg }}
              />
              <div className="min-w-0">
                <p className="text-white text-xs font-semibold line-clamp-2">{item.title}</p>
                <p className="text-blue-400 text-[11px]">by {item.author}</p>
                <p className="text-gray-400 text-[11px] line-clamp-2 mt-0.5">{item.description}</p>
                <p className="text-gray-500 text-[11px]">{item.format}</p>
                <div className="flex gap-1 flex-wrap">
                  {item.genres.map(g => <span key={g} className="text-blue-400 text-[10px]">{g}</span>)}
                </div>
                <p className="text-white font-bold text-xs mt-1">₹{item.price}</p>
                <p className="text-gray-600 text-[10px]">Delivery by {item.delivery}</p>
              </div>
            </div>
          )) : (
            <p className="text-gray-400 text-sm">Your order has been placed!</p>
          )}
        </div>

        <div className="flex gap-3 justify-center flex-wrap">
          <button
            onClick={() => navigate("/orders")}
            className="bg-[#252545] hover:bg-[#2e2e5a] border border-[#3e3e6a] text-gray-300 text-sm px-5 py-2.5 rounded transition-colors"
          >
            View My Orders
          </button>
          <button
            onClick={() => navigate("/")}
            className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-6 py-2.5 rounded flex items-center gap-2 transition-colors"
          >
            Continue Shopping 📚
          </button>
        </div>
      </div>
    </div>
  );
}
