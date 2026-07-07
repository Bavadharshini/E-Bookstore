import { createContext, useContext, useState } from "react";

/**
 * PincodeContext – stores the user's India pincode and derived delivery offset.
 * Delivery offset = base days added to each book's base delivery.
 */

const PincodeContext = createContext(null);

// Very rough zone mapping by first digit of pincode
// 1=North, 2=North/West, 3=West, 4=West/Central, 5=South, 6=South/Kerala, 7=East, 8=East/NE, 9=Military/Invalid
const ZONE_DAYS = { 1: 2, 2: 3, 3: 3, 4: 2, 5: 3, 6: 4, 7: 4, 8: 5, 9: 6 };

// A small sample of real pincodes → {city, state, days}
const PINCODE_DB = {
  "600001": { city: "Chennai",      state: "Tamil Nadu",     days: 2 },
  "600002": { city: "Chennai",      state: "Tamil Nadu",     days: 2 },
  "110001": { city: "New Delhi",    state: "Delhi",          days: 2 },
  "400001": { city: "Mumbai",       state: "Maharashtra",    days: 2 },
  "560001": { city: "Bengaluru",    state: "Karnataka",      days: 3 },
  "500001": { city: "Hyderabad",    state: "Telangana",      days: 3 },
  "700001": { city: "Kolkata",      state: "West Bengal",    days: 3 },
  "411001": { city: "Pune",         state: "Maharashtra",    days: 3 },
  "302001": { city: "Jaipur",       state: "Rajasthan",      days: 4 },
  "380001": { city: "Ahmedabad",    state: "Gujarat",        days: 3 },
  "641001": { city: "Coimbatore",   state: "Tamil Nadu",     days: 3 },
  "625001": { city: "Madurai",      state: "Tamil Nadu",     days: 3 },
  "682001": { city: "Kochi",        state: "Kerala",         days: 4 },
  "800001": { city: "Patna",        state: "Bihar",          days: 4 },
  "226001": { city: "Lucknow",      state: "Uttar Pradesh",  days: 3 },
  "160001": { city: "Chandigarh",   state: "Chandigarh",     days: 3 },
  "440001": { city: "Nagpur",       state: "Maharashtra",    days: 3 },
  "462001": { city: "Bhopal",       state: "Madhya Pradesh", days: 4 },
  "492001": { city: "Raipur",       state: "Chhattisgarh",   days: 4 },
  "751001": { city: "Bhubaneswar",  state: "Odisha",         days: 4 },
};

/** Returns a delivery date string e.g. "Thu, 24 Jul" from extra days offset */
export function computeDeliveryDate(extraDays) {
  const d = new Date();
  d.setDate(d.getDate() + extraDays);
  return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
}

/** Given a 6-digit pincode, return { city, state, days, valid } */
export function lookupPincode(pin) {
  if (!/^\d{6}$/.test(pin)) return { valid: false };
  if (PINCODE_DB[pin]) return { ...PINCODE_DB[pin], valid: true };
  // Fallback: zone by first digit
  const days = ZONE_DAYS[Number(pin[0])] ?? 5;
  return { city: null, state: null, days, valid: true };
}

export function PincodeProvider({ children }) {
  const [pincode, setPincode]   = useState("");
  const [location, setLocation] = useState(null); // { city, state, days } | null

  const applyPincode = (pin) => {
    const result = lookupPincode(pin);
    if (result.valid) {
      setPincode(pin);
      setLocation(result);
    }
    return result;
  };

  const clear = () => { setPincode(""); setLocation(null); };

  return (
    <PincodeContext.Provider value={{ pincode, location, applyPincode, clear }}>
      {children}
    </PincodeContext.Provider>
  );
}

export const usePincode = () => useContext(PincodeContext);
