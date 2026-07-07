import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";

const PAYMENT_METHODS = ["Credit Card", "Debit card", "UPI", "Wallet"];

export default function Payment() {
  const { subtotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [method, setMethod] = useState("Credit Card");
  const tax = Math.round(subtotal * 0.12);
  const payable = subtotal + tax;

  const handlePay = (e) => {
    e.preventDefault();
    navigate("/order-success");
  };

  return (
    <div className="flex-1 relative min-h-screen bg-[#1a3a5c] overflow-hidden flex items-center justify-center p-4">
      {/* Decorative background blobs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-4 right-8 w-20 h-20 rounded-full bg-orange-400 opacity-60" />
        <div className="absolute top-1/3 left-8 w-14 h-14 rounded-full bg-teal-500 opacity-40" />
        <div className="absolute bottom-16 left-1/4 w-10 h-10 rounded bg-yellow-400 opacity-50 rotate-12" />
        <div className="absolute bottom-8 right-1/3 w-8 h-8 rounded bg-red-400 opacity-50 rotate-45" />
        <div className="absolute top-1/4 left-1/2 w-6 h-6 rounded bg-yellow-300 opacity-60 rotate-12" />
        <div className="absolute top-3/4 right-10 w-12 h-12 rounded-full bg-blue-300 opacity-30" />
        {/* Wavy lines */}
        <svg className="absolute bottom-20 left-4 opacity-30" width="120" height="40" viewBox="0 0 120 40">
          <path d="M0 20 Q30 0 60 20 Q90 40 120 20" stroke="#c0a060" strokeWidth="2" fill="none"/>
        </svg>
        <svg className="absolute top-1/2 right-4 opacity-30" width="80" height="30" viewBox="0 0 80 30">
          <path d="M0 15 Q20 0 40 15 Q60 30 80 15" stroke="#c0a060" strokeWidth="2" fill="none"/>
        </svg>
      </div>

      {/* Payment card */}
      <div className="relative z-10 bg-[#1e1e2e] rounded-xl w-full max-w-lg shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#2e2e4a]">
          <h2 className="text-white font-semibold text-sm">Complete Payment</h2>
          <p className="text-white font-bold text-sm">Payable Amount: ₹{payable}</p>
        </div>

        <div className="flex min-h-[220px]">
          {/* Method tabs */}
          <div className="w-28 border-r border-[#2e2e4a] flex flex-col">
            {PAYMENT_METHODS.map((m) => (
              <button
                key={m}
                onClick={() => setMethod(m)}
                className={`text-left px-4 py-3 text-xs transition-colors ${
                  method === m
                    ? "bg-[#2a2a45] text-white border-l-2 border-blue-500"
                    : "text-gray-400 hover:text-white hover:bg-[#252540]"
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          {/* Form area */}
          <form onSubmit={handlePay} className="flex-1 p-5">
            {(method === "Credit Card" || method === "Debit card") && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-gray-500 text-[10px] block mb-1">Card Number</label>
                    <input placeholder="XXXX-XXXX-XXXX-XXXX" className="pay-input" />
                  </div>
                  <div>
                    <label className="text-gray-500 text-[10px] block mb-1">Name on Card</label>
                    <input placeholder="Name" className="pay-input" />
                  </div>
                  <div>
                    <label className="text-gray-500 text-[10px] block mb-1">CVV</label>
                    <input placeholder="XXX" maxLength={3} className="pay-input" />
                  </div>
                  <div>
                    <label className="text-gray-500 text-[10px] block mb-1">Date of Expiry</label>
                    <input placeholder="MM/YYYY" className="pay-input" />
                  </div>
                </div>
              </div>
            )}
            {method === "UPI" && (
              <div>
                <label className="text-gray-500 text-[10px] block mb-1">UPI ID</label>
                <input placeholder="yourname@upi" className="pay-input w-full" />
              </div>
            )}
            {method === "Wallet" && (
              <div className="space-y-2">
                {["Paytm", "PhonePe", "Amazon Pay"].map((w) => (
                  <label key={w} className="flex items-center gap-2 text-gray-300 text-xs cursor-pointer">
                    <input type="radio" name="wallet" value={w} className="accent-blue-500" /> {w}
                  </label>
                ))}
              </div>
            )}

            <div className="flex justify-end mt-4">
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-5 py-2 rounded flex items-center gap-1.5 transition-colors"
              >
                Pay Now 💳
              </button>
            </div>
          </form>
        </div>
      </div>

      <style>{`.pay-input { background:#13131f; border:1px solid #2e2e4a; color:#e5e7eb; font-size:11px; padding:7px 9px; border-radius:5px; width:100%; outline:none; } .pay-input:focus { border-color:#3b82f6; } .pay-input::placeholder { color:#4b5563; }`}</style>
    </div>
  );
}
