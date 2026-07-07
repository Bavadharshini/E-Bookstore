import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useCart } from "../context/CartContext";
import { CheckCircle2, AlertCircle, Tag } from "lucide-react";

const VALID_COUPONS = {
  APP100:     100,
  NEWUSER100: 100,
};

export default function ShoppingCart() {
  const { items, updateQty, removeFromCart, subtotal } = useCart();
  const navigate = useNavigate();
  const [useSaved, setUseSaved]     = useState(false);
  const [coupon, setCoupon]         = useState("");
  const [discount, setDiscount]     = useState(0);
  const [couponMsg, setCouponMsg]   = useState(null); // { ok: bool, text: string }
  const [countryCode, setCountryCode] = useState("+91");
  const [phone, setPhone]           = useState("");

  const tax   = Math.round(subtotal * 0.12);
  const total = subtotal + tax - discount;

  const applyCoupon = () => {
    const code = coupon.trim().toUpperCase();
    if (VALID_COUPONS[code]) {
      const amt = VALID_COUPONS[code];
      setDiscount(amt);
      setCouponMsg({ ok: true, text: `Coupon "${code}" applied! ₹${amt} off.` });
    } else {
      setDiscount(0);
      setCouponMsg({ ok: false, text: `"${code}" is not a valid coupon code.` });
    }
  };

  const breadcrumb = items[0]
    ? ["Home", "Non-Fiction", "Self Help", items[0].title, "Checkout"]
    : ["Home", "Checkout"];

  return (
    <div className="flex-1 bg-[#0f0f1a] min-h-screen">
      {/* Breadcrumb */}
      <div className="max-w-screen-xl mx-auto px-4 py-3 text-xs text-blue-400 flex gap-1 flex-wrap">
        {breadcrumb.map((crumb, i) => (
          <span key={i} className="flex items-center gap-1">
            {i > 0 && <span className="text-gray-600">/</span>}
            <span className={i === breadcrumb.length - 1 ? "text-gray-400" : "hover:underline cursor-pointer"}>{crumb}</span>
          </span>
        ))}
      </div>

      <div className="max-w-screen-xl mx-auto px-4 pb-10 space-y-6">
        <h1 className="text-white text-lg font-bold">Shopping Cart</h1>

        {/* Cart items */}
        <div className="bg-[#13131f] border border-[#2e2e4a] rounded-xl p-4 space-y-4">
          {items.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">
              Your cart is empty.{" "}
              <Link to="/" className="text-blue-400 underline">Browse books</Link>
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {items.map((item) => (
                <div key={item.id} className="flex gap-3">
                  <img
                    src={item.cover}
                    alt={item.title}
                    className="w-24 h-32 object-cover rounded flex-shrink-0"
                    style={{ background: item.coverBg }}
                  />
                  <div className="flex flex-col gap-1 min-w-0">
                    <p className="text-white text-sm font-semibold line-clamp-2">{item.title}</p>
                    <Link to={`/book/${item.id}`} className="text-blue-400 text-xs hover:underline">by {item.author}</Link>
                    <p className="text-gray-400 text-xs line-clamp-2">{item.description}</p>
                    <p className="text-gray-500 text-xs">{item.format}</p>
                    <div className="flex gap-1 flex-wrap">
                      {item.genres.map(g => <span key={g} className="text-blue-400 text-[10px]">{g}</span>)}
                    </div>
                    <p className="text-white font-bold text-sm">₹{item.price}</p>
                    <p className="text-gray-500 text-[11px]">Delivery by {item.delivery}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-gray-400 text-xs">{item.qty}</span>
                      <button
                        onClick={() => updateQty(item.id, -1)}
                        className="w-5 h-5 rounded bg-[#1e1e38] border border-[#2e2e4a] text-gray-300 text-xs flex items-center justify-center hover:bg-[#2a2a50]"
                      >−</button>
                      <button
                        onClick={() => updateQty(item.id, 1)}
                        className="w-5 h-5 rounded bg-[#1e1e38] border border-[#2e2e4a] text-gray-300 text-xs flex items-center justify-center hover:bg-[#2a2a50]"
                      >+</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Address + Order summary */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* ── Address ──────────────────────────────────────────────────── */}
          <div className="bg-[#13131f] border border-[#2e2e4a] rounded-xl p-5 space-y-4">
            <h2 className="text-white font-semibold text-sm">Address</h2>
            <label className="flex items-center gap-2 text-gray-400 text-xs cursor-pointer">
              <input type="checkbox" checked={useSaved} onChange={e => setUseSaved(e.target.checked)}
                className="accent-blue-500" />
              Use Saved Address
            </label>
            <div className="grid grid-cols-2 gap-3">
              <input placeholder="First Name"    className="col-span-1 input-field" />
              <input placeholder="Last Name"     className="col-span-1 input-field" />
              <input placeholder="Address Line"  className="col-span-2 input-field" />
              <input placeholder="e-mail"        className="col-span-2 input-field" />
              <input placeholder="City"          className="col-span-1 input-field" />
              <input placeholder="Pincode"       className="col-span-1 input-field" />

              {/* ── Phone: country code + number ─── */}
              <div className="col-span-2 flex gap-2 items-center">
                <div className="relative flex-shrink-0">
                  <select
                    value={countryCode}
                    onChange={e => setCountryCode(e.target.value)}
                    className="input-field w-20 pr-6 cursor-pointer appearance-none"
                  >
                    <option value="+91">🇮🇳 +91</option>
                    <option value="+1"> 🇺🇸 +1</option>
                    <option value="+44">🇬🇧 +44</option>
                    <option value="+971">🇦🇪 +971</option>
                    <option value="+65">🇸🇬 +65</option>
                    <option value="+60">🇲🇾 +60</option>
                  </select>
                </div>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={countryCode === "+91" ? 10 : 15}
                  value={phone}
                  onChange={e => setPhone(e.target.value.replace(/\D/g, ""))}
                  placeholder={countryCode === "+91" ? "10-digit mobile number" : "Phone number"}
                  className="input-field flex-1"
                />
              </div>

              <input placeholder="State"   className="col-span-1 input-field" />
              <select className="col-span-1 input-field">
                <option>India</option><option>USA</option><option>UK</option><option>UAE</option>
              </select>
            </div>
          </div>

          {/* ── Grand Total ───────────────────────────────────────────────── */}
          <div className="bg-[#13131f] border border-[#2e2e4a] rounded-xl overflow-hidden">
            <div className="h-28 bg-[#1a3a5c] relative overflow-hidden flex items-center justify-center">
              <div className="absolute inset-0 opacity-40"
                style={{ background: "radial-gradient(circle at 60% 50%, #2980b9 0%, #1a3a5c 70%)" }} />
              <span className="relative text-white text-xs font-medium opacity-70">📚 Book Collection</span>
            </div>
            <div className="p-5 space-y-3">
              <h2 className="text-white font-semibold text-sm">Grand Total</h2>
              <div className="flex justify-between text-xs text-gray-400">
                <span>Price ({items.length} items)</span>
                <span className="text-gray-200">₹{subtotal}.00</span>
              </div>
              <div className="flex justify-between text-xs text-gray-400">
                <span>Tax (12%)</span>
                <span className="text-gray-200">₹{tax}.00</span>
              </div>
              <div className="flex justify-between text-xs text-gray-400">
                <span>Delivery Charges</span>
                <span className="text-green-400">Free</span>
              </div>

              {/* Coupon */}
              <div className="space-y-1.5">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-500 pointer-events-none" />
                    <input
                      value={coupon}
                      onChange={e => { setCoupon(e.target.value); setCouponMsg(null); }}
                      onKeyDown={e => e.key === "Enter" && applyCoupon()}
                      placeholder="Coupon code (APP100, NEWUSER100)"
                      className="input-field pl-7"
                    />
                  </div>
                  <button
                    onClick={applyCoupon}
                    className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-3 py-1.5 rounded transition-colors flex-shrink-0"
                  >
                    Apply
                  </button>
                </div>
                {couponMsg && (
                  <div className={`flex items-center gap-1.5 text-[11px] ${couponMsg.ok ? "text-green-400" : "text-red-400"}`}>
                    {couponMsg.ok
                      ? <CheckCircle2 className="w-3 h-3 flex-shrink-0" />
                      : <AlertCircle  className="w-3 h-3 flex-shrink-0" />
                    }
                    {couponMsg.text}
                  </div>
                )}
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-xs text-gray-400">
                  <span>Coupon Discount</span>
                  <span className="text-green-400">−₹{discount}</span>
                </div>
              )}

              <div className="flex justify-between text-sm font-bold text-white border-t border-[#2e2e4a] pt-3">
                <span>Total Amount</span>
                <span>₹{total}</span>
              </div>
              <button
                onClick={() => items.length > 0 && navigate("/payment")}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm py-2.5 rounded flex items-center justify-center gap-2 transition-colors"
                disabled={items.length === 0}
              >
                Pay Now 💳
              </button>
            </div>
          </div>
        </div>
      </div>

      <style>{`.input-field { background:#1a1a2e; border:1px solid #2e2e4a; color:#d1d5db; font-size:12px; padding:8px 10px; border-radius:6px; width:100%; outline:none; } .input-field:focus { border-color:#3b82f6; } .input-field::placeholder { color:#4b5563; }`}</style>
    </div>
  );
}
