import { useState, useMemo } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import CategorySidebar from "./components/CategorySidebar";
import SearchBar, { applyFilters, getSuggestions } from "./components/SearchBar";
import BookSection from "./components/BookSection";
import BookCard from "./components/BookCard";
import PincodeBar from "./components/PincodeBar";
import BookChatbot from "./components/BookChatbot";
import BookDetail from "./pages/BookDetail";
import ShoppingCart from "./pages/ShoppingCart";
import Payment from "./pages/Payment";
import OrderSuccess from "./pages/OrderSuccess";
import MyOrders from "./pages/MyOrders";
import MyWishlist from "./pages/MyWishlist";
import MyWriters from "./pages/MyWriters";
import Login from "./pages/Login";
import Callback from "./pages/Callback";
import AdminDashboard from "./pages/AdminDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import { OrdersProvider } from "./context/OrdersContext";
import { PincodeProvider } from "./context/PincodeContext";
import { WishlistProvider } from "./context/WishlistContext";
import { useAuth } from "./context/AuthContext";
import { allBooks, bestsellers, newLaunches, CATEGORY_GENRE_MAP } from "./data/books";
import { useRecommendations } from "./hooks/useRecommendations";
import { Search, Sparkles } from "lucide-react";

function CataloguePage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const { recommendations, hasSignals } = useRecommendations(6);

  // ── Search / filter state ─────────────────────────────────────────────────
  const [query,      setQuery]      = useState("");
  const [language,   setLanguage]   = useState("All");
  const [format,     setFormat]     = useState("All");
  const [priceRange, setPriceRange] = useState("All");
  const [sortBy,     setSortBy]     = useState("relevance");

  // Reset to "All" category when user starts searching
  const handleQueryChange = (q) => {
    setQuery(q);
    if (q && activeCategory !== "All") setActiveCategory("All");
  };

  // ── Determine the pool of books to filter ────────────────────────────────
  const isAll    = activeCategory === "All";
  const genre    = CATEGORY_GENRE_MAP[activeCategory];
  const pool     = isAll ? allBooks : allBooks.filter((b) => b.genres.includes(genre));
  const hasSearch = query.trim() !== "" || language !== "All" || format !== "All" || priceRange !== "All";

  // ── Apply filters ─────────────────────────────────────────────────────────
  const filtered = useMemo(
    () => applyFilters(pool, { query, language, format, priceRange, sortBy }),
    [pool, query, language, format, priceRange, sortBy]
  );

  // ── Suggestions when no results ───────────────────────────────────────────
  const suggestions = useMemo(
    () => filtered.length === 0 && hasSearch ? getSuggestions(query) : [],
    [filtered.length, hasSearch, query]
  );

  // ── Derive what the main area should render ───────────────────────────────
  const renderContent = () => {
    // Active search / filter — show filtered results or no-results state
    if (hasSearch) {
      if (filtered.length > 0) {
        return (
          <BookSection
            title={`Results for "${query || activeCategory}"  (${filtered.length})`}
            books={filtered}
            paginate
          />
        );
      }
      // Zero results
      return (
        <div className="flex flex-col items-center py-12 gap-6">
          {/* No results message */}
          <div className="flex flex-col items-center gap-3 text-center">
            <Search className="w-10 h-10 text-gray-600" />
            <p className="text-white font-semibold text-sm">
              No results for &ldquo;{query}&rdquo;
            </p>
            <p className="text-gray-500 text-xs max-w-xs">
              We couldn&apos;t find an exact match. Try a different spelling or browse the suggestions below.
            </p>
          </div>

          {/* Suggested books */}
          {suggestions.length > 0 && (
            <div className="w-full">
              <h3 className="text-gray-400 text-xs font-semibold uppercase tracking-widest mb-3 px-1">
                You might also like
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {suggestions.map((b) => <BookCard key={b.id} book={b} />)}
              </div>
            </div>
          )}
        </div>
      );
    }

    // No search — category view
    if (!isAll) {
      return (
        <BookSection
          title={activeCategory}
          books={filtered}
          emptyMessage={`No books found in "${activeCategory}" yet.`}
          paginate
        />
      );
    }

    // Default "All" view — "Recommended for You" is driven by the agentic model
    const recTitle = (
      <span className="flex items-center gap-1.5">
        <Sparkles className="w-3.5 h-3.5 text-purple-400" />
        Recommended for You
        {hasSignals && (
          <span className="ml-1 text-[10px] font-normal text-purple-400 bg-purple-400/10 border border-purple-400/20 rounded-full px-2 py-0.5">
            AI&nbsp;Picks
          </span>
        )}
      </span>
    );
    return (
      <>
        <BookSection title={recTitle} sectionId="Recommended for You" books={recommendations} />
        <BookSection title="Bestsellers this Month" books={bestsellers} />
        <BookSection title="New Launches"           books={newLaunches} />
      </>
    );
  };

  return (
    <div className="flex flex-1 max-w-screen-xl mx-auto w-full">
      <CategorySidebar active={activeCategory} onSelect={(cat) => { setActiveCategory(cat); setQuery(""); }} />
      <main className="flex-1 flex flex-col min-w-0">
        <PincodeBar />
        <SearchBar
          query={query}          onQueryChange={handleQueryChange}
          language={language}    onLanguageChange={setLanguage}
          format={format}        onFormatChange={setFormat}
          priceRange={priceRange} onPriceRangeChange={setPriceRange}
          sortBy={sortBy}        onSortByChange={setSortBy}
        />
        <div className="p-4 overflow-y-auto">
          {renderContent()}
        </div>
      </main>
      <BookChatbot />
    </div>
  );
}

// Root smart redirect: admins go to /admin, customers stay on catalogue
function RootRedirect() {
  const { isAuthenticated, isLoading, isAdmin } = useAuth();
  if (isLoading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (isAdmin) return <Navigate to="/admin" replace />;
  return <CataloguePage />;
}

export default function App() {
  return (
    <OrdersProvider>
    <PincodeProvider>
    <WishlistProvider>
    <div className="min-h-screen bg-[#0f0f1a] text-white flex flex-col">
      <Navbar />
      <Routes>
        {/* Public */}
        <Route path="/login"    element={<Login />} />
        <Route path="/callback" element={<Callback />} />

        {/* Smart root: admin → /admin, customer → catalogue */}
        <Route path="/" element={<RootRedirect />} />
        <Route
          path="/book/:id"
          element={
            <ProtectedRoute customerOnly>
              <BookDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute customerOnly>
              <MyOrders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/wishlist"
          element={
            <ProtectedRoute customerOnly>
              <MyWishlist />
            </ProtectedRoute>
          }
        />
        <Route
          path="/writers"
          element={
            <ProtectedRoute customerOnly>
              <MyWriters />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cart"
          element={
            <ProtectedRoute customerOnly>
              <ShoppingCart />
            </ProtectedRoute>
          }
        />
        <Route
          path="/payment"
          element={
            <ProtectedRoute customerOnly>
              <Payment />
            </ProtectedRoute>
          }
        />
        <Route
          path="/order-success"
          element={
            <ProtectedRoute customerOnly>
              <OrderSuccess />
            </ProtectedRoute>
          }
        />

        {/* Admin-only route */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requireAdmin>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </div>
    </WishlistProvider>
    </PincodeProvider>
    </OrdersProvider>
  );
}
