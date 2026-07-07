import { useState } from "react";
import { MapPin, X, CheckCircle2, AlertCircle } from "lucide-react";
import { usePincode, lookupPincode, computeDeliveryDate } from "../context/PincodeContext";

export default function PincodeBar() {
  const { pincode, location, applyPincode, clear } = usePincode();
  const [input, setInput]   = useState(pincode || "");
  const [error, setError]   = useState("");

  const handleCheck = () => {
    setError("");
    if (!/^\d{6}$/.test(input.trim())) {
      setError("Enter a valid 6-digit India pincode.");
      return;
    }
    const result = applyPincode(input.trim());
    if (!result.valid) setError("Could not find that pincode.");
  };

  const handleClear = () => { clear(); setInput(""); setError(""); };

  // Preview delivery if location is set
  const deliveryPreview = location
    ? computeDeliveryDate(location.days + 2)   // +2 = book processing
    : null;

  return (
    <div className="bg-[#13131f] border-b border-[#2e2e4a] px-4 py-2.5 flex flex-wrap items-center gap-3">
      <MapPin className="w-4 h-4 text-blue-400 flex-shrink-0" />

      {location ? (
        /* ── Confirmed state ─────────────────────────────────── */
        <div className="flex items-center gap-2 flex-wrap">
          <CheckCircle2 className="w-3.5 h-3.5 text-green-400 flex-shrink-0" />
          <span className="text-white text-xs font-medium">
            {location.city ? `${location.city}, ${location.state}` : `Pincode ${pincode}`}
          </span>
          <span className="text-gray-500 text-xs">·</span>
          <span className="text-gray-400 text-xs">
            Estimated delivery by <span className="text-green-400 font-medium">{deliveryPreview}</span>
          </span>
          <button onClick={handleClear} className="text-gray-500 hover:text-gray-300 ml-1">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        /* ── Input state ─────────────────────────────────────── */
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-gray-400 text-xs hidden sm:inline">Check delivery to:</span>
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={input}
              onChange={(e) => { setInput(e.target.value.replace(/\D/g, "")); setError(""); }}
              onKeyDown={(e) => e.key === "Enter" && handleCheck()}
              placeholder="Enter pincode"
              className="bg-[#1a1a2e] border border-[#2e2e4a] text-gray-300 text-xs rounded px-2.5 py-1.5 w-28 focus:outline-none focus:border-blue-500 placeholder-gray-600"
            />
            <button
              onClick={handleCheck}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-3 py-1.5 rounded transition-colors"
            >
              Check
            </button>
          </div>
          {error && (
            <span className="flex items-center gap-1 text-red-400 text-[11px]">
              <AlertCircle className="w-3 h-3" /> {error}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
