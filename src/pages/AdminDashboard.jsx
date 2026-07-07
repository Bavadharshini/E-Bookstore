import { useState, useMemo, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import { allBooks } from "../data/books";
import { GoogleGenAI } from "@google/genai";
import {
  IndianRupee, ShoppingBag, TrendingUp,
  XCircle, CheckCircle2, AlertTriangle, Search, ChevronDown, ChevronUp,
  X, ChevronLeft, ChevronRight, Star, Sparkles, TrendingDown, Minus,
  RefreshCw, BarChart2, Tag,
} from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// SEED DATA  — 63 platform-wide orders spanning 12 months
// ─────────────────────────────────────────────────────────────────────────────
const NOW = new Date();
const MONTHS_SHORT = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function makeDate(monthsAgo, day, hour = 10) {
  const d = new Date(NOW);
  d.setDate(day);
  d.setMonth(d.getMonth() - monthsAgo);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

const B = allBooks; // shorthand

const SEED_ORDERS = [
  // ── 11 months ago ──
  { id:"ORD-0001", customer:"Aarav Mehta",    email:"aarav@example.com",   date:makeDate(11,5),  total:748,  cancelledAt:null,
    items:[{...B[0],qty:1},{...B[3],qty:1}] },
  { id:"ORD-0002", customer:"Divya Nair",     email:"divya@example.com",   date:makeDate(11,12), total:549,  cancelledAt:null,
    items:[{...B[18],qty:1}] },
  { id:"ORD-0003", customer:"Raj Patel",      email:"raj@example.com",     date:makeDate(11,20), total:448,  cancelledAt:makeDate(11,22),
    items:[{...B[24],qty:1}] },
  { id:"ORD-0004", customer:"Simran Kaur",    email:"simran@example.com",  date:makeDate(11,25), total:1099, cancelledAt:null,
    items:[{...B[36],qty:1},{...B[6],qty:1}] },
  // ── 10 months ago ──
  { id:"ORD-0005", customer:"Priya Sharma",   email:"priya@example.com",   date:makeDate(10,3),  total:829,  cancelledAt:null,
    items:[{...B[9],qty:1},{...B[11],qty:1}] },
  { id:"ORD-0006", customer:"Kiran Reddy",    email:"kiran@example.com",   date:makeDate(10,8),  total:379,  cancelledAt:null,
    items:[{...B[15],qty:1}] },
  { id:"ORD-0007", customer:"Anita Thomas",   email:"anita@example.com",   date:makeDate(10,14), total:698,  cancelledAt:null,
    items:[{...B[27],qty:1},{...B[29],qty:1}] },
  { id:"ORD-0008", customer:"Vikram Sinha",   email:"vikram@example.com",  date:makeDate(10,22), total:449,  cancelledAt:null,
    items:[{...B[25],qty:1}] },
  // ── 9 months ago ──
  { id:"ORD-0009", customer:"Meena Iyer",     email:"meena@example.com",   date:makeDate(9,2),   total:1198, cancelledAt:null,
    items:[{...B[36],qty:1},{...B[34],qty:1}] },
  { id:"ORD-0010", customer:"Suresh Balaji",  email:"suresh@example.com",  date:makeDate(9,7),   total:599,  cancelledAt:null,
    items:[{...B[24],qty:1}] },
  { id:"ORD-0011", customer:"Pooja Verma",    email:"pooja@example.com",   date:makeDate(9,15),  total:748,  cancelledAt:null,
    items:[{...B[0],qty:1},{...B[3],qty:1}] },
  { id:"ORD-0012", customer:"Arjun Kumar",    email:"arjun@example.com",   date:makeDate(9,19),  total:349,  cancelledAt:null,
    items:[{...B[19],qty:1}] },
  { id:"ORD-0013", customer:"Lakshmi Pillai", email:"lakshmi@example.com", date:makeDate(9,28),  total:499,  cancelledAt:null,
    items:[{...B[4],qty:1}] },
  // ── 8 months ago ──
  { id:"ORD-0014", customer:"Rahul Gupta",    email:"rahul@example.com",   date:makeDate(8,4),   total:1248, cancelledAt:null,
    items:[{...B[38],qty:1},{...B[21],qty:1}] },
  { id:"ORD-0015", customer:"Nisha Kapoor",   email:"nisha@example.com",   date:makeDate(8,9),   total:249,  cancelledAt:null,
    items:[{...B[11],qty:1}] },
  { id:"ORD-0016", customer:"Deepak Roy",     email:"deepak@example.com",  date:makeDate(8,16),  total:1297, cancelledAt:makeDate(8,17),
    items:[{...B[54],qty:1},{...B[55],qty:1}] },
  { id:"ORD-0017", customer:"Sanya Singh",    email:"sanya@example.com",   date:makeDate(8,24),  total:699,  cancelledAt:null,
    items:[{...B[45],qty:1}] },
  { id:"ORD-0018", customer:"Mohan Das",      email:"mohan@example.com",   date:makeDate(8,30),  total:879,  cancelledAt:null,
    items:[{...B[63],qty:1},{...B[6],qty:1}] },
  // ── 7 months ago ──
  { id:"ORD-0019", customer:"Kavitha Menon",  email:"kavitha@example.com", date:makeDate(7,3),   total:549,  cancelledAt:null,
    items:[{...B[18],qty:1}] },
  { id:"ORD-0020", customer:"Ravi Krishnan",  email:"ravi@example.com",    date:makeDate(7,6),   total:598,  cancelledAt:null,
    items:[{...B[9],qty:1},{...B[10],qty:1}] },
  { id:"ORD-0021", customer:"Anjali Bose",    email:"anjali@example.com",  date:makeDate(7,11),  total:419,  cancelledAt:null,
    items:[{...B[13],qty:1}] },
  { id:"ORD-0022", customer:"Pranav Shah",    email:"pranav@example.com",  date:makeDate(7,17),  total:1099, cancelledAt:null,
    items:[{...B[36],qty:1},{...B[6],qty:1}] },
  { id:"ORD-0023", customer:"Tanya Mishra",   email:"tanya@example.com",   date:makeDate(7,23),  total:299,  cancelledAt:null,
    items:[{...B[2],qty:1}] },
  { id:"ORD-0024", customer:"Siddharth Jain", email:"sid@example.com",     date:makeDate(7,29),  total:349,  cancelledAt:null,
    items:[{...B[6],qty:1},{...B[7],qty:1}] },
  // ── 6 months ago ──
  { id:"ORD-0025", customer:"Rekha Pillai",   email:"rekha@example.com",   date:makeDate(6,2),   total:748,  cancelledAt:null,
    items:[{...B[0],qty:1},{...B[3],qty:1}] },
  { id:"ORD-0026", customer:"Amar Singh",     email:"amar@example.com",    date:makeDate(6,7),   total:879,  cancelledAt:null,
    items:[{...B[27],qty:1},{...B[30],qty:1}] },
  { id:"ORD-0027", customer:"Fatima Hassan",  email:"fatima@example.com",  date:makeDate(6,12),  total:1148, cancelledAt:null,
    items:[{...B[38],qty:1},{...B[34],qty:1}] },
  { id:"ORD-0028", customer:"Rohan Joshi",    email:"rohan@example.com",   date:makeDate(6,20),  total:649,  cancelledAt:null,
    items:[{...B[36],qty:1}] },
  { id:"ORD-0029", customer:"Sneha Iyer",     email:"sneha@example.com",   date:makeDate(6,25),  total:448,  cancelledAt:makeDate(6,26),
    items:[{...B[25],qty:1}] },
  // ── 5 months ago ──
  { id:"ORD-0030", customer:"Harsh Malhotra", email:"harsh@example.com",   date:makeDate(5,4),   total:599,  cancelledAt:null,
    items:[{...B[24],qty:1}] },
  { id:"ORD-0031", customer:"Preethi Raj",    email:"preethi@example.com", date:makeDate(5,8),   total:798,  cancelledAt:null,
    items:[{...B[39],qty:1},{...B[40],qty:1}] },
  { id:"ORD-0032", customer:"Vikash Rao",     email:"vikash@example.com",  date:makeDate(5,13),  total:699,  cancelledAt:null,
    items:[{...B[45],qty:1}] },
  { id:"ORD-0033", customer:"Ayesha Khan",    email:"ayesha@example.com",  date:makeDate(5,19),  total:1397, cancelledAt:null,
    items:[{...B[38],qty:1},{...B[36],qty:1}] },
  { id:"ORD-0034", customer:"Gaurav Pandey",  email:"gaurav@example.com",  date:makeDate(5,27),  total:349,  cancelledAt:null,
    items:[{...B[19],qty:1}] },
  // ── 4 months ago ──
  { id:"ORD-0035", customer:"Sunita Rao",     email:"sunita@example.com",  date:makeDate(4,3),   total:1099, cancelledAt:null,
    items:[{...B[18],qty:1},{...B[27],qty:1}] },
  { id:"ORD-0036", customer:"Nitin Sharma",   email:"nitin@example.com",   date:makeDate(4,9),   total:499,  cancelledAt:null,
    items:[{...B[4],qty:1}] },
  { id:"ORD-0037", customer:"Pooja Agarwal",  email:"pooja2@example.com",  date:makeDate(4,14),  total:748,  cancelledAt:null,
    items:[{...B[0],qty:1},{...B[3],qty:1}] },
  { id:"ORD-0038", customer:"Manish Gupta",   email:"manish@example.com",  date:makeDate(4,20),  total:879,  cancelledAt:null,
    items:[{...B[63],qty:1},{...B[6],qty:1}] },
  { id:"ORD-0039", customer:"Swati Misra",    email:"swati@example.com",   date:makeDate(4,26),  total:419,  cancelledAt:makeDate(4,27),
    items:[{...B[13],qty:1}] },
  { id:"ORD-0040", customer:"Ramesh Nair",    email:"ramesh@example.com",  date:makeDate(4,29),  total:649,  cancelledAt:null,
    items:[{...B[36],qty:1}] },
  // ── 3 months ago ──
  { id:"ORD-0041", customer:"Tanvi Mehta",    email:"tanvi@example.com",   date:makeDate(3,2),   total:1248, cancelledAt:null,
    items:[{...B[38],qty:1},{...B[21],qty:1}] },
  { id:"ORD-0042", customer:"Saurabh Das",    email:"saurabh@example.com", date:makeDate(3,7),   total:379,  cancelledAt:null,
    items:[{...B[15],qty:1}] },
  { id:"ORD-0043", customer:"Aisha Patel",    email:"aisha@example.com",   date:makeDate(3,12),  total:1097, cancelledAt:null,
    items:[{...B[36],qty:1},{...B[34],qty:1}] },
  { id:"ORD-0044", customer:"Kartik Anand",   email:"kartik@example.com",  date:makeDate(3,18),  total:549,  cancelledAt:null,
    items:[{...B[18],qty:1}] },
  { id:"ORD-0045", customer:"Ritu Verma",     email:"ritu@example.com",    date:makeDate(3,23),  total:799,  cancelledAt:null,
    items:[{...B[39],qty:1}] },
  { id:"ORD-0046", customer:"Dev Malhotra",   email:"dev@example.com",     date:makeDate(3,28),  total:598,  cancelledAt:null,
    items:[{...B[9],qty:1},{...B[11],qty:1}] },
  // ── 2 months ago ──
  { id:"ORD-0047", customer:"Laleh Rostami",  email:"laleh@example.com",   date:makeDate(2,3),   total:1099, cancelledAt:null,
    items:[{...B[36],qty:1},{...B[6],qty:1}] },
  { id:"ORD-0048", customer:"Sunil Reddy",    email:"sunil@example.com",   date:makeDate(2,8),   total:749,  cancelledAt:null,
    items:[{...B[38],qty:1}] },
  { id:"ORD-0049", customer:"Gayatri Singh",  email:"gayatri@example.com", date:makeDate(2,14),  total:1197, cancelledAt:null,
    items:[{...B[54],qty:1},{...B[34],qty:1}] },
  { id:"ORD-0050", customer:"Navin Kumar",    email:"navin@example.com",   date:makeDate(2,19),  total:699,  cancelledAt:null,
    items:[{...B[45],qty:1}] },
  { id:"ORD-0051", customer:"Sangeetha Raj",  email:"sang@example.com",    date:makeDate(2,24),  total:748,  cancelledAt:null,
    items:[{...B[0],qty:1},{...B[3],qty:1}] },
  { id:"ORD-0052", customer:"Prateek Joshi",  email:"prateek@example.com", date:makeDate(2,28),  total:879,  cancelledAt:makeDate(2,29),
    items:[{...B[27],qty:1},{...B[30],qty:1}] },
  // ── 1 month ago ──
  { id:"ORD-0053", customer:"Mira Kapoor",    email:"mira@example.com",    date:makeDate(1,4),   total:1396, cancelledAt:null,
    items:[{...B[38],qty:1},{...B[36],qty:1}] },
  { id:"ORD-0054", customer:"Vishal Chandra", email:"vishal@example.com",  date:makeDate(1,9),   total:599,  cancelledAt:null,
    items:[{...B[24],qty:1}] },
  { id:"ORD-0055", customer:"Renu Sharma",    email:"renu@example.com",    date:makeDate(1,13),  total:1148, cancelledAt:null,
    items:[{...B[36],qty:1},{...B[54],qty:1}] },
  { id:"ORD-0056", customer:"Aryan Bose",     email:"aryan@example.com",   date:makeDate(1,17),  total:879,  cancelledAt:null,
    items:[{...B[18],qty:1},{...B[21],qty:1}] },
  { id:"ORD-0057", customer:"Payal Mehta",    email:"payal@example.com",   date:makeDate(1,22),  total:349,  cancelledAt:null,
    items:[{...B[6],qty:1},{...B[7],qty:1}] },
  { id:"ORD-0058", customer:"Kunal Iyer",     email:"kunal@example.com",   date:makeDate(1,27),  total:499,  cancelledAt:null,
    items:[{...B[34],qty:1}] },
  // ── This month ──
  { id:"ORD-0059", customer:"Neha Trivedi",   email:"neha@example.com",    date:makeDate(0,2),   total:1099, cancelledAt:null,
    items:[{...B[36],qty:1},{...B[6],qty:1}] },
  { id:"ORD-0060", customer:"Abhishek Roy",   email:"abhi@example.com",    date:makeDate(0,5),   total:748,  cancelledAt:null,
    items:[{...B[0],qty:1},{...B[3],qty:1}] },
  { id:"ORD-0061", customer:"Sonal Gupta",    email:"sonal@example.com",   date:makeDate(0,8),   total:799,  cancelledAt:null,
    items:[{...B[39],qty:1}] },
  { id:"ORD-0062", customer:"Tarun Pillai",   email:"tarun@example.com",   date:makeDate(0,11),  total:549,  cancelledAt:null,
    items:[{...B[18],qty:1}] },
  { id:"ORD-0063", customer:"Kavya Nair",     email:"kavya@example.com",   date:makeDate(0,13),  total:1248, cancelledAt:null,
    items:[{...B[38],qty:1},{...B[21],qty:1}] },
];

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────
function fmtDate(iso) {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// CHART — pure SVG, no external lib
// ─────────────────────────────────────────────────────────────────────────────
function SalesChart({ orders }) {
  const [view, setView] = useState("monthly"); // weekly | monthly | yearly
  const [hovered, setHovered] = useState(null);

  const chartBuckets = useMemo(() => {
    const delivered = orders.filter(o => !o.cancelledAt);
    const now = new Date();

    if (view === "weekly") {
      // Last 8 weeks
      const buckets = Array.from({ length: 8 }, (_, i) => {
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - (7 - i) * 7);
        weekStart.setHours(0, 0, 0, 0);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 7);
        const mo = MONTHS_SHORT[weekStart.getMonth()];
        const label = `${mo} ${weekStart.getDate()}`;
        return { label, revenue: 0, orders: 0, from: weekStart, to: weekEnd };
      });
      for (const o of delivered) {
        const d = new Date(o.date);
        for (const b of buckets) {
          if (d >= b.from && d < b.to) { b.revenue += o.total; b.orders += 1; break; }
        }
      }
      return buckets;
    }

    if (view === "monthly") {
      // Last 12 months
      const map = {};
      for (let i = 11; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${MONTHS_SHORT[d.getMonth()]} '${String(d.getFullYear()).slice(-2)}`;
        map[key] = { label: key, revenue: 0, orders: 0, yr: d.getFullYear(), mo: d.getMonth() };
      }
      for (const o of delivered) {
        const d = new Date(o.date);
        const key = `${MONTHS_SHORT[d.getMonth()]} '${String(d.getFullYear()).slice(-2)}`;
        if (map[key]) { map[key].revenue += o.total; map[key].orders += 1; }
      }
      return Object.values(map);
    }

    // yearly — last 3 years
    const years = [now.getFullYear() - 2, now.getFullYear() - 1, now.getFullYear()];
    const buckets = years.map(y => ({ label: String(y), revenue: 0, orders: 0 }));
    for (const o of delivered) {
      const y = new Date(o.date).getFullYear();
      const b = buckets.find(b => b.label === String(y));
      if (b) { b.revenue += o.total; b.orders += 1; }
    }
    return buckets;
  }, [view, orders]);

  const maxVal = Math.max(...chartBuckets.map(b => b.revenue), 1);
  const W = 680, H = 160, GAP = 5;
  const bw = (W - GAP * (chartBuckets.length + 1)) / chartBuckets.length;

  return (
    <div className="bg-[#1a1a2e] border border-[#2e2e4a] rounded-xl p-5">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <div>
          <h2 className="text-white font-semibold text-sm">Sales Over Time</h2>
          <p className="text-gray-500 text-xs mt-0.5">Delivered orders only · hover bars for detail</p>
        </div>
        {/* ── Period Dropdown ── */}
        <div className="relative">
          <select
            value={view}
            onChange={e => { setView(e.target.value); setHovered(null); }}
            className="appearance-none bg-[#13131f] border border-[#2e2e4a] text-gray-300 text-xs rounded px-3 py-1.5 pr-7 focus:outline-none focus:border-blue-500 cursor-pointer"
          >
            <option value="weekly">Weekly (last 8 weeks)</option>
            <option value="monthly">Monthly (last 12 months)</option>
            <option value="yearly">Yearly (last 3 years)</option>
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-500 pointer-events-none" />
        </div>
      </div>

      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H + 36}`} style={{ width:"100%", minWidth:"360px" }}>
          {/* Gridlines */}
          {[0, 0.25, 0.5, 0.75, 1].map(pct => {
            const y = H - pct * H;
            return (
              <g key={pct}>
                <line x1={0} y1={y} x2={W} y2={y} stroke="#2e2e4a" strokeWidth={1}/>
                <text x={2} y={y - 3} fill="#57606a" fontSize={9}>
                  ₹{(maxVal * pct / 1000).toFixed(maxVal < 3000 ? 1 : 0)}k
                </text>
              </g>
            );
          })}

          {/* Bars */}
          {chartBuckets.map((d, i) => {
            const x  = GAP + i * (bw + GAP);
            const bh = Math.max((d.revenue / maxVal) * H, d.revenue > 0 ? 3 : 0);
            const y  = H - bh;
            const hov = hovered === i;
            return (
              <g key={i} onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)} style={{ cursor:"default" }}>
                <rect x={x} y={y} width={bw} height={bh} rx={3}
                  fill={hov ? "#7c5cd8" : "#3b82d4"} opacity={hov ? 1 : 0.8}/>

                {/* Tooltip */}
                {hov && d.revenue > 0 && (
                  <g>
                    <rect x={Math.min(x, W - 106)} y={Math.max(y - 40, 4)} width={104} height={36} rx={4}
                      fill="#1e1e32" stroke="#3e3e6a" strokeWidth={1}/>
                    <text x={Math.min(x, W - 106) + 8} y={Math.max(y - 40, 4) + 14} fill="#c4b5fd" fontSize={9} fontWeight="700">{d.label}</text>
                    <text x={Math.min(x, W - 106) + 8} y={Math.max(y - 40, 4) + 26} fill="#9ca3af" fontSize={9}>
                      ₹{d.revenue.toLocaleString()} · {d.orders} orders
                    </text>
                  </g>
                )}

                <text x={x + bw / 2} y={H + 14} fill={hov ? "#c4b5fd" : "#9ca3af"}
                  fontSize={view === "monthly" ? 8 : 9} textAnchor="middle" fontWeight={hov ? "700" : "400"}>
                  {d.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Summary row */}
      <div className="mt-4 grid grid-cols-3 gap-3 text-center border-t border-[#2e2e4a] pt-4">
        <div>
          <p className="text-gray-500 text-[10px] uppercase tracking-widest">Total Revenue</p>
          <p className="text-white font-bold text-sm">₹{chartBuckets.reduce((s,b)=>s+b.revenue,0).toLocaleString()}</p>
        </div>
        <div>
          <p className="text-gray-500 text-[10px] uppercase tracking-widest">Total Orders</p>
          <p className="text-white font-bold text-sm">{chartBuckets.reduce((s,b)=>s+b.orders,0)}</p>
        </div>
        <div>
          <p className="text-gray-500 text-[10px] uppercase tracking-widest">Avg / Period</p>
          <p className="text-white font-bold text-sm">
            ₹{Math.round(chartBuckets.reduce((s,b)=>s+b.revenue,0) / Math.max(chartBuckets.filter(b=>b.orders>0).length,1)).toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STAT CARD
// ─────────────────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, accent }) {
  return (
    <div className="bg-[#1a1a2e] border border-[#2e2e4a] rounded-xl p-5 flex items-start gap-4">
      <div className={`p-3 rounded-lg flex-shrink-0 ${accent}`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div className="min-w-0">
        <p className="text-gray-400 text-xs">{label}</p>
        <p className="text-white font-bold text-xl leading-tight">{value}</p>
        {sub && <p className="text-gray-500 text-[11px] mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STATUS BADGE
// ─────────────────────────────────────────────────────────────────────────────
function StatusBadge({ cancelled }) {
  return cancelled ? (
    <span className="inline-flex items-center gap-1 bg-red-900/40 text-red-400 border border-red-800/40 text-[10px] font-medium px-2 py-0.5 rounded-full whitespace-nowrap">
      <XCircle className="w-2.5 h-2.5"/>Cancelled
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 bg-green-900/40 text-green-400 border border-green-800/40 text-[10px] font-medium px-2 py-0.5 rounded-full whitespace-nowrap">
      <CheckCircle2 className="w-2.5 h-2.5"/>Delivered
    </span>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// GEMINI HELPER  — shared by both AI sections
// ─────────────────────────────────────────────────────────────────────────────
const GEMINI_KEY   = import.meta.env.VITE_GEMINI_API_KEY ?? "";
const GEMINI_MODEL = "gemini-2.5-flash";

async function* streamGemini(prompt) {
  if (!GEMINI_KEY) {
    yield "⚠️ Add VITE_GEMINI_API_KEY to your .env file.";
    return;
  }
  const ai = new GoogleGenAI({ apiKey: GEMINI_KEY });
  const stream = await ai.models.generateContentStream({
    model: GEMINI_MODEL,
    contents: prompt,
    config: { temperature: 0.4, maxOutputTokens: 600 },
  });
  for await (const chunk of stream) {
    if (chunk.text) yield chunk.text;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// AI-ASSISTED PRICING PANEL
// ─────────────────────────────────────────────────────────────────────────────
function AIPricingPanel({ pricingBooks }) {
  // Map: bookId → { status: "idle"|"loading"|"done"|"error", text: string }
  const [results, setResults] = useState({});
  const [analysing, setAnalysing] = useState(false);

  const analyseBook = useCallback(async (book, orderCount) => {
    setResults(prev => ({ ...prev, [book.id]: { status: "loading", text: "" } }));

    const prompt =
      `You are a pricing strategist for an online bookstore called Bookworm.\n` +
      `Analyse this book and suggest an optimal retail price in Indian Rupees (₹).\n\n` +
      `Book details:\n` +
      `- Title: ${book.title}\n` +
      `- Author: ${book.author}\n` +
      `- Genres: ${book.genres.join(", ")}\n` +
      `- Format: ${book.format}\n` +
      `- Current price: ₹${book.price}\n` +
      `- Star rating: ${book.rating}/5\n` +
      `- All-time catalogue copies sold: ${book.sells}\n` +
      `- Platform orders (last 12 months): ${orderCount}\n\n` +
      `Respond in this exact format (3 lines, no extra text):\n` +
      `Suggested price: ₹<number>\n` +
      `Reasoning: <one sentence why>\n` +
      `Strategy: <one of: Increase / Decrease / Hold — with a brief note>`;

    let text = "";
    try {
      for await (const chunk of streamGemini(prompt)) {
        text += chunk;
        setResults(prev => ({ ...prev, [book.id]: { status: "loading", text } }));
      }
      setResults(prev => ({ ...prev, [book.id]: { status: "done", text } }));
    } catch (err) {
      setResults(prev => ({ ...prev, [book.id]: { status: "error", text: `⚠️ ${err.message}` } }));
    }
  }, []);

  const analyseAll = useCallback(async () => {
    setAnalysing(true);
    for (const { book, orderCount } of pricingBooks) {
      await analyseBook(book, orderCount);
    }
    setAnalysing(false);
  }, [pricingBooks, analyseBook]);

  const clearAll = () => setResults({});

  return (
    <div className="bg-[#1a1a2e] border border-[#2e2e4a] rounded-xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-[#2e2e4a] flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-purple-700/30 border border-purple-700/40">
            <Tag className="w-4 h-4 text-purple-400" />
          </div>
          <div>
            <h2 className="text-white font-semibold text-sm flex items-center gap-1.5">
              AI-Assisted Pricing
              <span className="text-[10px] font-normal text-purple-400 bg-purple-400/10 border border-purple-400/20 rounded-full px-2 py-0.5 ml-1">
                Gemini
              </span>
            </h2>
            <p className="text-gray-500 text-xs mt-0.5">
              Gemini analyses demand, rating &amp; sales to suggest optimal prices
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {Object.keys(results).length > 0 && (
            <button
              onClick={clearAll}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded border border-[#2e2e4a] text-gray-400 hover:text-white transition-colors"
            >
              <RefreshCw className="w-3 h-3" /> Clear
            </button>
          )}
          <button
            onClick={analyseAll}
            disabled={analysing}
            className="flex items-center gap-1.5 text-xs px-4 py-1.5 rounded bg-purple-700 hover:bg-purple-600 disabled:opacity-50 text-white transition-colors"
          >
            {analysing
              ? <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              : <Sparkles className="w-3 h-3" />
            }
            {analysing ? "Analysing…" : "Analyse All"}
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs min-w-[700px]">
          <thead>
            <tr className="text-gray-500 border-b border-[#2e2e4a] bg-[#13131f]">
              <th className="px-5 py-3 text-left font-medium">Book</th>
              <th className="px-5 py-3 text-right font-medium">Current Price</th>
              <th className="px-5 py-3 text-right font-medium">Catalogue Sold</th>
              <th className="px-5 py-3 text-right font-medium">Platform Orders</th>
              <th className="px-5 py-3 text-right font-medium">Rating</th>
              <th className="px-5 py-3 text-left font-medium pl-4">AI Suggestion</th>
              <th className="px-5 py-3 text-center font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {pricingBooks.map(({ book, orderCount }, i) => {
              const r = results[book.id];
              // Parse suggested price from text for colour coding
              const suggestedPrice = r?.text
                ? Number(r.text.match(/Suggested price:\s*₹(\d+)/i)?.[1])
                : null;
              const delta = suggestedPrice && !isNaN(suggestedPrice) ? suggestedPrice - book.price : null;

              return (
                <tr key={book.id} className={`border-b border-[#2e2e4a] last:border-0 hover:bg-[#1e1e38] transition-colors ${i%2===1?"bg-[#16162a]":""}`}>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <img src={book.cover} alt={book.title} className="w-8 h-10 object-cover rounded flex-shrink-0" style={{ background: book.coverBg }} />
                      <div className="min-w-0">
                        <p className="text-white text-xs font-medium line-clamp-1">{book.title}</p>
                        <p className="text-gray-500 text-[10px]">{book.author}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-white font-bold text-right">₹{book.price}</td>
                  <td className="px-5 py-3 text-gray-300 text-right">{book.sells}</td>
                  <td className="px-5 py-3 text-right">
                    <span className={`font-bold ${orderCount >= 3 ? "text-yellow-400" : "text-gray-300"}`}>
                      {orderCount}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <span className="flex items-center justify-end gap-1 text-yellow-400">
                      <Star className="w-3 h-3 fill-yellow-400" />{book.rating}
                    </span>
                  </td>

                  {/* AI result cell */}
                  <td className="px-5 py-3 pl-4 max-w-[280px]">
                    {!r && <span className="text-gray-600 text-[10px]">—</span>}
                    {r?.status === "loading" && (
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-purple-400 text-[10px]">
                          <span className="w-2 h-2 border border-purple-400/50 border-t-purple-400 rounded-full animate-spin" />
                          Thinking…
                        </div>
                        {r.text && (
                          <p className="text-gray-400 text-[10px] leading-relaxed whitespace-pre-line">{r.text}</p>
                        )}
                      </div>
                    )}
                    {(r?.status === "done" || r?.status === "error") && (
                      <div className="space-y-1">
                        {/* Suggested price badge */}
                        {suggestedPrice && delta !== null && (
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`font-bold text-sm ${delta > 0 ? "text-green-400" : delta < 0 ? "text-red-400" : "text-gray-300"}`}>
                              ₹{suggestedPrice}
                            </span>
                            <span className={`flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded-full font-medium border ${
                              delta > 0
                                ? "text-green-400 bg-green-900/30 border-green-800/40"
                                : delta < 0
                                  ? "text-red-400 bg-red-900/30 border-red-800/40"
                                  : "text-gray-400 bg-gray-800/40 border-gray-700/40"
                            }`}>
                              {delta > 0 ? <TrendingUp className="w-2.5 h-2.5" /> : delta < 0 ? <TrendingDown className="w-2.5 h-2.5" /> : <Minus className="w-2.5 h-2.5" />}
                              {delta > 0 ? `+₹${delta}` : delta < 0 ? `-₹${Math.abs(delta)}` : "No change"}
                            </span>
                          </div>
                        )}
                        <p className="text-gray-400 text-[10px] leading-relaxed whitespace-pre-line line-clamp-4">{r.text}</p>
                      </div>
                    )}
                  </td>

                  {/* Action button */}
                  <td className="px-5 py-3 text-center">
                    <button
                      onClick={() => analyseBook(book, orderCount)}
                      disabled={r?.status === "loading"}
                      className="flex items-center gap-1 text-[10px] px-2.5 py-1 rounded bg-purple-700/30 hover:bg-purple-700/60 border border-purple-700/40 text-purple-300 hover:text-white disabled:opacity-40 transition-colors whitespace-nowrap mx-auto"
                    >
                      {r?.status === "loading"
                        ? <span className="w-2.5 h-2.5 border border-purple-300/40 border-t-purple-300 rounded-full animate-spin" />
                        : <Sparkles className="w-2.5 h-2.5" />
                      }
                      {r ? "Re-run" : "Get AI Price"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DEMAND FORECAST PANEL
// ─────────────────────────────────────────────────────────────────────────────
function DemandForecastPanel({ forecastBooks }) {
  const [forecasts, setForecasts] = useState({});
  const [running, setRunning]     = useState(false);

  const forecastBook = useCallback(async (book, monthlyTrend) => {
    setForecasts(prev => ({ ...prev, [book.id]: { status: "loading", text: "" } }));

    const prompt =
      `You are a demand forecasting analyst for Bookworm, an online bookstore.\n` +
      `Provide a concise 30/60/90-day demand forecast for the book below.\n\n` +
      `Book details:\n` +
      `- Title: ${book.title}\n` +
      `- Author: ${book.author}\n` +
      `- Genres: ${book.genres.join(", ")}\n` +
      `- Format: ${book.format}\n` +
      `- Price: ₹${book.price}\n` +
      `- Star rating: ${book.rating}/5\n` +
      `- All-time copies sold: ${book.sells}\n` +
      `- Recent platform order volume (last 12 months): ${monthlyTrend.total} orders, ` +
      `peak month ${monthlyTrend.peak} orders\n\n` +
      `Respond in exactly this format (no extra headings):\n` +
      `30-day forecast: <number> units — <brief reason>\n` +
      `60-day forecast: <number> units — <brief reason>\n` +
      `90-day forecast: <number> units — <brief reason>\n` +
      `Trend: <Rising / Stable / Declining>\n` +
      `Restock recommendation: <one sentence>`;

    let text = "";
    try {
      for await (const chunk of streamGemini(prompt)) {
        text += chunk;
        setForecasts(prev => ({ ...prev, [book.id]: { status: "loading", text } }));
      }
      setForecasts(prev => ({ ...prev, [book.id]: { status: "done", text } }));
    } catch (err) {
      setForecasts(prev => ({ ...prev, [book.id]: { status: "error", text: `⚠️ ${err.message}` } }));
    }
  }, []);

  const forecastAll = useCallback(async () => {
    setRunning(true);
    for (const item of forecastBooks) {
      await forecastBook(item.book, item.trend);
    }
    setRunning(false);
  }, [forecastBooks, forecastBook]);

  const clearAll = () => setForecasts({});

  // Parse trend keyword from text
  const parseTrend = (text) => {
    const m = text?.match(/Trend:\s*(Rising|Stable|Declining)/i);
    return m?.[1] ?? null;
  };

  return (
    <div className="bg-[#1a1a2e] border border-[#2e2e4a] rounded-xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-[#2e2e4a] flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-blue-700/30 border border-blue-700/40">
            <BarChart2 className="w-4 h-4 text-blue-400" />
          </div>
          <div>
            <h2 className="text-white font-semibold text-sm flex items-center gap-1.5">
              Demand Forecast — High Selling Books
              <span className="text-[10px] font-normal text-blue-400 bg-blue-400/10 border border-blue-400/20 rounded-full px-2 py-0.5 ml-1">
                Gemini
              </span>
            </h2>
            <p className="text-gray-500 text-xs mt-0.5">
              30 / 60 / 90-day AI demand projections for top-selling titles
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {Object.keys(forecasts).length > 0 && (
            <button
              onClick={clearAll}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded border border-[#2e2e4a] text-gray-400 hover:text-white transition-colors"
            >
              <RefreshCw className="w-3 h-3" /> Clear
            </button>
          )}
          <button
            onClick={forecastAll}
            disabled={running}
            className="flex items-center gap-1.5 text-xs px-4 py-1.5 rounded bg-blue-700 hover:bg-blue-600 disabled:opacity-50 text-white transition-colors"
          >
            {running
              ? <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              : <BarChart2 className="w-3 h-3" />
            }
            {running ? "Forecasting…" : "Forecast All"}
          </button>
        </div>
      </div>

      {/* Cards grid */}
      <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        {forecastBooks.map(({ book, trend }) => {
          const f = forecasts[book.id];
          const trendWord = f?.status === "done" ? parseTrend(f.text) : null;

          // Extract 30/60/90 numbers for mini bar chart
          const extract = (label) => {
            const m = f?.text?.match(new RegExp(`${label}-day forecast:\\s*(\\d+)`, "i"));
            return m ? Number(m[1]) : null;
          };
          const d30 = extract("30"), d60 = extract("60"), d90 = extract("90");
          const maxD = Math.max(d30 ?? 0, d60 ?? 0, d90 ?? 0, 1);

          return (
            <div key={book.id} className="bg-[#13131f] border border-[#2e2e4a] rounded-xl p-4 flex flex-col gap-3">
              {/* Book header */}
              <div className="flex items-start gap-3">
                <img src={book.cover} alt={book.title} className="w-10 h-14 object-cover rounded flex-shrink-0" style={{ background: book.coverBg }} />
                <div className="flex-1 min-w-0">
                  <p className="text-white text-xs font-semibold line-clamp-1">{book.title}</p>
                  <p className="text-gray-500 text-[10px]">by {book.author}</p>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className="text-yellow-400 text-[10px] flex items-center gap-0.5">
                      <Star className="w-2.5 h-2.5 fill-yellow-400" />{book.rating}
                    </span>
                    <span className="text-gray-500 text-[10px]">{book.sells} sold</span>
                    <span className="text-gray-500 text-[10px]">₹{book.price}</span>
                    <span className="text-gray-500 text-[10px]">{trend.total} platform orders</span>
                  </div>
                </div>
                {/* Trend badge */}
                {trendWord && (
                  <span className={`flex-shrink-0 flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full border ${
                    trendWord === "Rising"
                      ? "text-green-400 bg-green-900/30 border-green-800/40"
                      : trendWord === "Declining"
                        ? "text-red-400 bg-red-900/30 border-red-800/40"
                        : "text-yellow-400 bg-yellow-900/20 border-yellow-800/30"
                  }`}>
                    {trendWord === "Rising"    ? <TrendingUp   className="w-2.5 h-2.5" /> :
                     trendWord === "Declining" ? <TrendingDown className="w-2.5 h-2.5" /> :
                                                 <Minus        className="w-2.5 h-2.5" />}
                    {trendWord}
                  </span>
                )}
              </div>

              {/* State: idle */}
              {!f && (
                <button
                  onClick={() => forecastBook(book, trend)}
                  className="w-full flex items-center justify-center gap-1.5 text-xs py-2 rounded-lg bg-blue-700/20 hover:bg-blue-700/40 border border-blue-700/30 text-blue-300 transition-colors"
                >
                  <BarChart2 className="w-3 h-3" /> Generate Forecast
                </button>
              )}

              {/* State: loading */}
              {f?.status === "loading" && (
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-blue-400 text-[10px]">
                    <span className="w-2 h-2 border border-blue-400/40 border-t-blue-400 rounded-full animate-spin" />
                    Forecasting…
                  </div>
                  {f.text && <p className="text-gray-400 text-[10px] leading-relaxed whitespace-pre-line">{f.text}</p>}
                </div>
              )}

              {/* State: done */}
              {f?.status === "done" && (
                <div className="space-y-3">
                  {/* Mini bar chart for 30/60/90 */}
                  {d30 !== null && d60 !== null && d90 !== null && (
                    <div className="flex items-end gap-2 h-10">
                      {[
                        { label: "30d", val: d30, color: "#3b82d4" },
                        { label: "60d", val: d60, color: "#7c5cd8" },
                        { label: "90d", val: d90, color: "#059669" },
                      ].map(({ label, val, color }) => (
                        <div key={label} className="flex flex-col items-center gap-0.5 flex-1">
                          <span className="text-[9px] text-gray-400 font-medium">{val}</span>
                          <div
                            className="w-full rounded-t"
                            style={{
                              height: `${Math.max((val / maxD) * 28, 3)}px`,
                              background: color,
                              opacity: 0.8,
                            }}
                          />
                          <span className="text-[9px] text-gray-600">{label}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {/* Full text */}
                  <p className="text-gray-400 text-[10px] leading-relaxed whitespace-pre-line">{f.text}</p>
                  <button
                    onClick={() => forecastBook(book, trend)}
                    className="flex items-center gap-1 text-[10px] text-gray-500 hover:text-gray-300 transition-colors"
                  >
                    <RefreshCw className="w-2.5 h-2.5" /> Re-run
                  </button>
                </div>
              )}

              {/* State: error */}
              {f?.status === "error" && (
                <p className="text-red-400 text-[10px]">{f.text}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN PAGE
// ─────────────────────────────────────────────────────────────────────────────
const PAGE_SIZE     = 10;
const CAT_PAGE_SIZE = 15;
const LOW_STOCK_THRESHOLD = 150;

export default function AdminDashboard() {
  const { user } = useAuth();

  // ── Orders table state ────────────────────────────────────────────────────
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQ,      setSearchQ]      = useState("");
  const [sortKey,      setSortKey]      = useState("date");
  const [sortDir,      setSortDir]      = useState("desc");
  const [page,         setPage]         = useState(1);
  const [expandedId,   setExpandedId]   = useState(null);

  // ── Catalogue pagination state ────────────────────────────────────────────
  const [catPage,      setCatPage]      = useState(1);
  const catTotalPages  = Math.ceil(allBooks.length / CAT_PAGE_SIZE);
  const catBooks       = allBooks.slice((catPage - 1) * CAT_PAGE_SIZE, catPage * CAT_PAGE_SIZE);

  // ── Platform stats ────────────────────────────────────────────────────────
  const delivered      = SEED_ORDERS.filter(o => !o.cancelledAt);
  const cancelled      = SEED_ORDERS.filter(o =>  o.cancelledAt);
  const totalRevenue   = delivered.reduce((s, o) => s + o.total, 0);
  const uniqueCusts    = new Set(SEED_ORDERS.map(o => o.email)).size;
  const avgOrder       = Math.round(totalRevenue / Math.max(delivered.length, 1));

  // ── Cancelled books list (unique books from cancelled orders) ─────────────
  const cancelledBooks = useMemo(() => {
    const map = {};
    for (const o of cancelled) {
      for (const item of o.items) {
        if (!map[item.id]) map[item.id] = { ...item, cancelCount: 0 };
        map[item.id].cancelCount += item.qty;
      }
    }
    return Object.values(map).sort((a, b) => b.cancelCount - a.cancelCount);
  }, []);

  // ── Restock alerts (top-sold books in catalogue by allBooks.sells) ─────────
  const restockBooks = useMemo(() => {
    // Score each book by platform order count
    const orderCount = {};
    for (const o of delivered) {
      for (const item of o.items) {
        orderCount[item.id] = (orderCount[item.id] || 0) + item.qty;
      }
    }
    // Books with high demand (order count > 0) and low catalogue sells signal (proxy for stock)
    return allBooks
      .map(b => ({ ...b, platformOrders: orderCount[b.id] || 0 }))
      .filter(b => b.platformOrders >= 2 || b.sells < LOW_STOCK_THRESHOLD)
      .sort((a, b) => b.platformOrders - a.platformOrders)
      .slice(0, 8);
  }, []);

  // ── AI Pricing: top 10 books by combined (platform orders × 3 + catalogue sells÷50) ──
  const pricingBooks = useMemo(() => {
    const orderCount = {};
    for (const o of delivered) {
      for (const item of o.items) {
        orderCount[item.id] = (orderCount[item.id] || 0) + item.qty;
      }
    }
    return allBooks
      .map(b => ({ book: b, orderCount: orderCount[b.id] || 0 }))
      .sort((a, b) => (b.orderCount * 3 + b.book.sells / 50) - (a.orderCount * 3 + a.book.sells / 50))
      .slice(0, 10);
  }, []);

  // ── Demand Forecast: top 8 books by platform orders with monthly trend data ─
  const forecastBooks = useMemo(() => {
    const orderByBook  = {};   // bookId → total orders
    const orderByMonth = {};   // bookId → { month → count }
    for (const o of delivered) {
      const month = new Date(o.date).toISOString().slice(0, 7); // "2024-06"
      for (const item of o.items) {
        orderByBook[item.id]  = (orderByBook[item.id]  || 0) + item.qty;
        if (!orderByMonth[item.id]) orderByMonth[item.id] = {};
        orderByMonth[item.id][month] = (orderByMonth[item.id][month] || 0) + item.qty;
      }
    }
    return allBooks
      .map(b => {
        const total  = orderByBook[b.id] || 0;
        const months = orderByMonth[b.id] || {};
        const peak   = Math.max(...Object.values(months), 0);
        return { book: b, trend: { total, peak, months } };
      })
      .sort((a, b) => (b.trend.total * 2 + b.book.sells / 100) - (a.trend.total * 2 + a.book.sells / 100))
      .slice(0, 8);
  }, []);

  // ── Filtered / sorted orders ──────────────────────────────────────────────
  const filteredOrders = useMemo(() => {
    let list = [...SEED_ORDERS];
    if (statusFilter === "delivered") list = list.filter(o => !o.cancelledAt);
    if (statusFilter === "cancelled") list = list.filter(o =>  o.cancelledAt);
    const q = searchQ.trim().toLowerCase();
    if (q) list = list.filter(o =>
      o.customer.toLowerCase().includes(q) ||
      o.email.toLowerCase().includes(q) ||
      o.id.toLowerCase().includes(q) ||
      o.items.some(i => i.title.toLowerCase().includes(q))
    );
    list.sort((a, b) => {
      const va = sortKey === "date"  ? new Date(a.date)  :
                 sortKey === "total" ? a.total            : a.customer;
      const vb = sortKey === "date"  ? new Date(b.date)  :
                 sortKey === "total" ? b.total            : b.customer;
      if (va < vb) return sortDir === "asc" ? -1 : 1;
      if (va > vb) return sortDir === "asc" ?  1 : -1;
      return 0;
    });
    return list;
  }, [statusFilter, searchQ, sortKey, sortDir]);

  const totalPages = Math.ceil(filteredOrders.length / PAGE_SIZE);
  const paginated  = filteredOrders.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("desc"); }
    setPage(1);
  };
  const SortIcon = ({ k }) => sortKey !== k
    ? <ChevronDown className="w-3 h-3 text-gray-600 inline ml-0.5"/>
    : sortDir === "asc"
      ? <ChevronUp   className="w-3 h-3 text-blue-400 inline ml-0.5"/>
      : <ChevronDown className="w-3 h-3 text-blue-400 inline ml-0.5"/>;

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="flex-1 min-h-screen bg-[#0f0f1a]">

      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-8 space-y-8">

        {/* ── Welcome ── */}
        <div>
          <h1 className="text-white text-xl font-bold mb-1">
            Welcome back, {user?.given_name ?? user?.name ?? "Admin"} 👋
          </h1>
          <p className="text-gray-400 text-sm">Platform overview — orders, revenue, cancellations &amp; restock alerts.</p>
        </div>

        {/* ── Stat Cards ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={IndianRupee} label="Total Revenue"     value={`₹${totalRevenue.toLocaleString()}`} sub="delivered orders only"         accent="bg-blue-600"/>
          <StatCard icon={ShoppingBag} label="Total Orders"      value={SEED_ORDERS.length}                   sub={`${delivered.length} delivered`}  accent="bg-purple-600"/>
          <StatCard icon={XCircle}     label="Cancellations"     value={cancelled.length}                     sub={`${Math.round(cancelled.length/SEED_ORDERS.length*100)}% cancellation rate`} accent="bg-red-600"/>
          <StatCard icon={TrendingUp}  label="Avg Order Value"   value={`₹${avgOrder}`}                       sub={`${uniqueCusts} unique customers`} accent="bg-green-600"/>
        </div>

        {/* ── Sales Chart (weekly / monthly / yearly dropdown) ── */}
        <SalesChart orders={SEED_ORDERS}/>

        {/* ── Orders List ── */}
        <div className="bg-[#1a1a2e] border border-[#2e2e4a] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#2e2e4a]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-white font-semibold text-sm">All Orders</h2>
                <p className="text-gray-500 text-xs mt-0.5">{filteredOrders.length} orders</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {/* Status filter pills */}
                {[
                  { key:"all",       label:`All (${SEED_ORDERS.length})` },
                  { key:"delivered", label:`Delivered (${delivered.length})` },
                  { key:"cancelled", label:`Cancelled (${cancelled.length})` },
                ].map(({ key, label }) => (
                  <button key={key} onClick={() => { setStatusFilter(key); setPage(1); }}
                    className={`text-xs px-3 py-1.5 rounded-full border transition-colors font-medium ${
                      statusFilter === key
                        ? "bg-blue-600 border-blue-600 text-white"
                        : "border-[#2e2e4a] text-gray-400 hover:text-white"
                    }`}>
                    {label}
                  </button>
                ))}
                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-500 pointer-events-none"/>
                  <input value={searchQ} onChange={e => { setSearchQ(e.target.value); setPage(1); }}
                    placeholder="Customer / book…"
                    className="bg-[#13131f] border border-[#2e2e4a] text-gray-300 text-xs rounded pl-7 pr-6 py-1.5 w-40 focus:outline-none focus:border-blue-500 placeholder-gray-600"/>
                  {searchQ && (
                    <button onClick={() => { setSearchQ(""); setPage(1); }} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                      <X className="w-3 h-3"/>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs min-w-[680px]">
              <thead>
                <tr className="text-gray-500 border-b border-[#2e2e4a] bg-[#13131f]">
                  <th className="px-4 py-3 w-6"></th>
                  <th className="px-4 py-3 text-left font-medium">Order ID</th>
                  <th className="px-4 py-3 text-left font-medium cursor-pointer hover:text-gray-300 select-none" onClick={() => toggleSort("customer")}>
                    Customer <SortIcon k="customer"/>
                  </th>
                  <th className="px-4 py-3 text-left font-medium cursor-pointer hover:text-gray-300 select-none" onClick={() => toggleSort("date")}>
                    Date <SortIcon k="date"/>
                  </th>
                  <th className="px-4 py-3 text-left font-medium">Items</th>
                  <th className="px-4 py-3 text-right font-medium cursor-pointer hover:text-gray-300 select-none" onClick={() => toggleSort("total")}>
                    Total <SortIcon k="total"/>
                  </th>
                  <th className="px-4 py-3 text-left font-medium pl-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {paginated.length === 0 ? (
                  <tr><td colSpan={7} className="text-center text-gray-500 py-10">No orders match your filter.</td></tr>
                ) : paginated.map(order => {
                  const isExp = expandedId === order.id;
                  return (
                    <>
                      <tr key={order.id}
                        className={`border-b border-[#2e2e4a] hover:bg-[#1e1e38] transition-colors ${isExp ? "bg-[#1e1e38]" : ""} ${order.cancelledAt ? "opacity-70" : ""}`}>
                        <td className="px-4 py-3 text-center">
                          <button onClick={() => setExpandedId(isExp ? null : order.id)}
                            className="text-gray-500 hover:text-white transition-colors">
                            {isExp ? <ChevronUp className="w-3.5 h-3.5"/> : <ChevronDown className="w-3.5 h-3.5"/>}
                          </button>
                        </td>
                        <td className="px-4 py-3 font-mono text-[10px] text-blue-400">{order.id}</td>
                        <td className="px-4 py-3">
                          <p className="text-white font-medium">{order.customer}</p>
                          <p className="text-gray-500 text-[10px]">{order.email}</p>
                        </td>
                        <td className="px-4 py-3 text-gray-300">{fmtDate(order.date)}</td>
                        <td className="px-4 py-3 text-gray-400">{order.items.length} title{order.items.length > 1 ? "s" : ""}</td>
                        <td className="px-4 py-3 text-white font-bold text-right">₹{order.total.toLocaleString()}</td>
                        <td className="px-4 py-3 pl-4"><StatusBadge cancelled={!!order.cancelledAt}/></td>
                      </tr>
                      {isExp && (
                        <tr key={`${order.id}-exp`} className="bg-[#13131f] border-b border-[#2e2e4a]">
                          <td colSpan={7} className="px-8 py-4">
                            <p className="text-gray-500 text-[10px] font-semibold uppercase tracking-widest mb-3">Order Items</p>
                            <div className="flex flex-wrap gap-3">
                              {order.items.map(item => (
                                <div key={item.id} className="flex gap-3 bg-[#1a1a2e] border border-[#2e2e4a] rounded-lg p-2.5 max-w-[240px]">
                                  <img src={item.cover} alt={item.title} className="w-10 h-14 object-cover rounded flex-shrink-0" style={{ background: item.coverBg }}/>
                                  <div className="min-w-0">
                                    <p className="text-white text-[11px] font-semibold line-clamp-1">{item.title}</p>
                                    <p className="text-purple-400 text-[10px]">by {item.author}</p>
                                    <p className="text-gray-500 text-[10px]">{item.format}</p>
                                    <div className="flex gap-1 flex-wrap mt-0.5">
                                      {item.genres.slice(0,2).map(g => <span key={g} className="text-blue-400 text-[9px]">{g}</span>)}
                                    </div>
                                    <p className="text-white font-bold text-[11px] mt-0.5">₹{item.price} × {item.qty}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                            {order.cancelledAt && (
                              <p className="text-red-400 text-[10px] mt-3 flex items-center gap-1.5">
                                <XCircle className="w-3 h-3"/> Cancelled on {fmtDate(order.cancelledAt)}. Refund processed.
                              </p>
                            )}
                          </td>
                        </tr>
                      )}
                    </>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-5 py-3 border-t border-[#2e2e4a] flex items-center justify-between">
              <p className="text-gray-500 text-xs">
                Showing {(page-1)*PAGE_SIZE+1}–{Math.min(page*PAGE_SIZE, filteredOrders.length)} of {filteredOrders.length}
              </p>
              <div className="flex items-center gap-1">
                <button onClick={() => setPage(p => Math.max(1,p-1))} disabled={page===1}
                  className="p-1.5 rounded bg-[#13131f] border border-[#2e2e4a] text-gray-400 hover:text-white disabled:opacity-30 transition-colors">
                  <ChevronLeft className="w-3.5 h-3.5"/>
                </button>
                {Array.from({ length: totalPages }, (_,i) => i+1).map(p => (
                  <button key={p} onClick={() => setPage(p)}
                    className={`w-7 h-7 rounded text-xs font-medium transition-colors ${
                      page === p ? "bg-blue-600 text-white border border-blue-600"
                                 : "bg-[#13131f] border border-[#2e2e4a] text-gray-400 hover:text-white"}`}>
                    {p}
                  </button>
                ))}
                <button onClick={() => setPage(p => Math.min(totalPages,p+1))} disabled={page===totalPages}
                  className="p-1.5 rounded bg-[#13131f] border border-[#2e2e4a] text-gray-400 hover:text-white disabled:opacity-30 transition-colors">
                  <ChevronRight className="w-3.5 h-3.5"/>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── Cancelled Books ── */}
        <div className="bg-[#1a1a2e] border border-[#2e2e4a] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#2e2e4a] flex items-center gap-3">
            <XCircle className="w-4 h-4 text-red-400"/>
            <div>
              <h2 className="text-white font-semibold text-sm">Books in Cancelled Orders</h2>
              <p className="text-gray-500 text-xs mt-0.5">{cancelledBooks.length} distinct title{cancelledBooks.length !== 1 ? "s" : ""} appeared in a cancelled order</p>
            </div>
          </div>
          {cancelledBooks.length === 0 ? (
            <div className="px-5 py-8 text-center text-gray-500 text-sm flex flex-col items-center gap-2">
              <CheckCircle2 className="w-8 h-8 text-green-600"/>No cancellations yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs min-w-[520px]">
                <thead>
                  <tr className="text-gray-500 border-b border-[#2e2e4a] bg-[#13131f]">
                    <th className="px-5 py-3 text-left font-medium">Book</th>
                    <th className="px-5 py-3 text-left font-medium">Genre</th>
                    <th className="px-5 py-3 text-right font-medium">Price</th>
                    <th className="px-5 py-3 text-right font-medium">Cancelled Copies</th>
                    <th className="px-5 py-3 text-right font-medium">Revenue Lost</th>
                  </tr>
                </thead>
                <tbody>
                  {cancelledBooks.map((book, i) => (
                    <tr key={book.id} className={`border-b border-[#2e2e4a] last:border-0 hover:bg-[#1e1e38] transition-colors ${i%2===1?"bg-[#16162a]":""}`}>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <img src={book.cover} alt={book.title} className="w-8 h-10 object-cover rounded flex-shrink-0" style={{ background:book.coverBg }}/>
                          <div className="min-w-0">
                            <p className="text-white text-xs font-medium line-clamp-1">{book.title}</p>
                            <p className="text-gray-500 text-[10px]">{book.author}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex gap-1 flex-wrap">
                          {book.genres.slice(0,2).map(g => (
                            <span key={g} className="bg-[#252545] border border-[#3e3e6a] text-blue-300 text-[10px] px-1.5 py-0.5 rounded">{g}</span>
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-3 text-white text-right">₹{book.price}</td>
                      <td className="px-5 py-3 text-right">
                        <span className="text-red-400 font-bold">{book.cancelCount}</span>
                      </td>
                      <td className="px-5 py-3 text-red-400 font-medium text-right">
                        −₹{(book.price * book.cancelCount).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ── Restock Alerts ── */}
        <div className="bg-[#1a1a2e] border border-[#2e2e4a] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#2e2e4a] flex items-center gap-3">
            <AlertTriangle className="w-4 h-4 text-yellow-400"/>
            <div>
              <h2 className="text-white font-semibold text-sm">Restock Alerts — High Demand Books</h2>
              <p className="text-gray-500 text-xs mt-0.5">Books ordered most on this platform or with low all-time catalogue stock signals</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs min-w-[560px]">
              <thead>
                <tr className="text-gray-500 border-b border-[#2e2e4a] bg-[#13131f]">
                  <th className="px-5 py-3 text-left font-medium">Book</th>
                  <th className="px-5 py-3 text-left font-medium">Genre</th>
                  <th className="px-5 py-3 text-right font-medium">Price</th>
                  <th className="px-5 py-3 text-right font-medium">Platform Orders</th>
                  <th className="px-5 py-3 text-right font-medium">Catalogue Sold</th>
                  <th className="px-5 py-3 text-center font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {restockBooks.map((book, i) => {
                  const urgent = book.platformOrders >= 3 || book.sells < 100;
                  return (
                    <tr key={book.id} className={`border-b border-[#2e2e4a] last:border-0 hover:bg-[#1e1e38] transition-colors ${i%2===1?"bg-[#16162a]":""}`}>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <img src={book.cover} alt={book.title} className="w-8 h-10 object-cover rounded flex-shrink-0" style={{ background:book.coverBg }}/>
                          <div className="min-w-0">
                            <p className="text-white text-xs font-medium line-clamp-1">{book.title}</p>
                            <p className="text-gray-500 text-[10px]">{book.author}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex gap-1 flex-wrap">
                          {book.genres.slice(0,2).map(g => (
                            <span key={g} className="bg-[#252545] border border-[#3e3e6a] text-blue-300 text-[10px] px-1.5 py-0.5 rounded">{g}</span>
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-3 text-white text-right">₹{book.price}</td>
                      <td className="px-5 py-3 text-right">
                        <span className={`font-bold ${book.platformOrders >= 3 ? "text-yellow-400" : "text-gray-300"}`}>
                          {book.platformOrders}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-gray-300 text-right">{book.sells}</td>
                      <td className="px-5 py-3 text-center">
                        {urgent ? (
                          <span className="inline-flex items-center gap-1 bg-red-900/40 text-red-300 border border-red-800/40 text-[10px] font-medium px-2 py-0.5 rounded-full">
                            <AlertTriangle className="w-2.5 h-2.5"/> Restock Now
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 bg-yellow-900/30 text-yellow-400 border border-yellow-800/30 text-[10px] font-medium px-2 py-0.5 rounded-full">
                            Monitor
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── AI-Assisted Pricing ── */}
        <AIPricingPanel pricingBooks={pricingBooks} />

        {/* ── Demand Forecast ── */}
        <DemandForecastPanel forecastBooks={forecastBooks} />

        {/* ── Book Catalogue ── */}
        <div className="bg-[#1a1a2e] border border-[#2e2e4a] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#2e2e4a] flex items-center justify-between">
            <div>
              <h2 className="text-white font-semibold text-sm">Full Book Catalogue</h2>
              <p className="text-gray-500 text-xs mt-0.5">
                {allBooks.length} titles · page {catPage} of {catTotalPages}
              </p>
            </div>
            <span className="text-gray-500 text-xs">
              Showing {(catPage - 1) * CAT_PAGE_SIZE + 1}–{Math.min(catPage * CAT_PAGE_SIZE, allBooks.length)} of {allBooks.length}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs min-w-[560px]">
              <thead>
                <tr className="text-gray-500 border-b border-[#2e2e4a] bg-[#13131f]">
                  <th className="px-5 py-3 text-left font-medium">Title</th>
                  <th className="px-5 py-3 text-left font-medium">Author</th>
                  <th className="px-5 py-3 text-left font-medium">Genre</th>
                  <th className="px-5 py-3 text-right font-medium">Price</th>
                  <th className="px-5 py-3 text-right font-medium">Sold</th>
                  <th className="px-5 py-3 text-center font-medium">Rating</th>
                  <th className="px-5 py-3 text-left font-medium">Section</th>
                </tr>
              </thead>
              <tbody>
                {catBooks.map((book, i) => (
                  <tr key={book.id} className={`border-b border-[#2e2e4a] last:border-0 hover:bg-[#1e1e38] transition-colors ${i%2===1?"bg-[#16162a]":""}`}>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <img src={book.cover} alt={book.title} className="w-8 h-10 object-cover rounded flex-shrink-0" style={{ background:book.coverBg }}/>
                        <span className="text-white font-medium line-clamp-1">{book.title}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-gray-400">{book.author}</td>
                    <td className="px-5 py-3">
                      <div className="flex gap-1 flex-wrap">
                        {book.genres.slice(0,2).map(g => (
                          <span key={g} className="bg-[#252545] border border-[#3e3e6a] text-blue-300 text-[10px] px-1.5 py-0.5 rounded">{g}</span>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-3 text-white font-medium text-right">₹{book.price}</td>
                    <td className="px-5 py-3 text-gray-300 text-right">{book.sells}</td>
                    <td className="px-5 py-3 text-center">
                      <span className="flex items-center justify-center gap-1 text-yellow-400">
                        <Star className="w-3 h-3 fill-yellow-400"/>{book.rating}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                        book.section==="recommended" ? "bg-blue-900/50 text-blue-300"   :
                        book.section==="bestsellers" ? "bg-green-900/50 text-green-300" :
                                                       "bg-purple-900/50 text-purple-300"
                      }`}>
                        {book.section==="newLaunches" ? "New Launch" : book.section==="bestsellers" ? "Bestseller" : "Recommended"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Catalogue pagination footer */}
          <div className="px-5 py-3 border-t border-[#2e2e4a] flex items-center justify-between">
            <p className="text-gray-500 text-xs">
              {(catPage - 1) * CAT_PAGE_SIZE + 1}–{Math.min(catPage * CAT_PAGE_SIZE, allBooks.length)} of {allBooks.length} books
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCatPage(p => Math.max(1, p - 1))}
                disabled={catPage === 1}
                className="p-1.5 rounded bg-[#13131f] border border-[#2e2e4a] text-gray-400 hover:text-white disabled:opacity-30 transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5"/>
              </button>
              {Array.from({ length: catTotalPages }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  onClick={() => setCatPage(p)}
                  className={`w-7 h-7 rounded text-xs font-medium transition-colors ${
                    catPage === p
                      ? "bg-blue-600 text-white border border-blue-600"
                      : "bg-[#13131f] border border-[#2e2e4a] text-gray-400 hover:text-white"
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => setCatPage(p => Math.min(catTotalPages, p + 1))}
                disabled={catPage === catTotalPages}
                className="p-1.5 rounded bg-[#13131f] border border-[#2e2e4a] text-gray-400 hover:text-white disabled:opacity-30 transition-colors"
              >
                <ChevronRight className="w-3.5 h-3.5"/>
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
