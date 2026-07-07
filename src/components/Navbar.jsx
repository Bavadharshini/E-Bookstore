import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingCart, User, Menu, X, BookOpen, LogOut, LayoutDashboard } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useAuth0 } from "@auth0/auth0-react";

const navLinks = [
  { label: "My Orders",   to: "/orders" },
  { label: "My Wishlist", to: "/wishlist" },
  { label: "My Writers",  to: "/writers" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { totalCount } = useCart();
  const navigate = useNavigate();
  const { isAuthenticated, isLoading, user, isAdmin } = useAuth();
  const { logout } = useAuth0();

  const handleLogout = () => {
    setUserMenuOpen(false);
    logout({ logoutParams: { returnTo: window.location.origin + "/login" } });
  };

  return (
    <nav className="bg-[#1a1a2e] border-b border-[#2e2e4a] sticky top-0 z-50">
      <div className="max-w-screen-xl mx-auto px-4 flex items-center h-14 gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 text-white font-bold text-lg min-w-max">
          <BookOpen className="w-5 h-5 text-purple-400" />
          <span>Book Worm</span>
        </Link>

        {/* Desktop nav links (only for authenticated non-admin users) */}
        {isAuthenticated && !isAdmin && (
          <div className="hidden md:flex items-center gap-1 ml-4">
            {navLinks.map(({ label, to }) => (
              <Link
                key={label}
                to={to}
                className="text-gray-300 hover:text-white text-sm px-3 py-1.5 rounded hover:bg-white/10 transition-colors"
              >
                {label}
              </Link>
            ))}
          </div>
        )}

        {/* Admin badge */}
        {isAdmin && (
          <div className="hidden md:flex items-center ml-4">
            <Link
              to="/admin"
              className="flex items-center gap-1.5 text-purple-300 hover:text-white text-sm px-3 py-1.5 rounded hover:bg-white/10 transition-colors"
            >
              <LayoutDashboard className="w-4 h-4" />
              Admin Panel
            </Link>
          </div>
        )}

        {/* Spacer */}
        <div className="flex-1" />

        {/* Right-side actions */}
        <div className="flex items-center gap-3">
          {/* Cart – only for authenticated, non-admin users */}
          {isAuthenticated && !isAdmin && (
            <button
              onClick={() => navigate("/cart")}
              className="relative text-gray-300 hover:text-white transition-colors"
            >
              <ShoppingCart className="w-5 h-5" />
              {totalCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {totalCount}
                </span>
              )}
            </button>
          )}

          {/* User menu */}
          {!isLoading && (
            isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen((v) => !v)}
                  className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors"
                >
                  {user?.picture ? (
                    <img
                      src={user.picture}
                      alt={user.name}
                      className="w-7 h-7 rounded-full border border-[#3e3e6a]"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-purple-600 flex items-center justify-center text-white text-xs font-bold">
                      {user?.name?.charAt(0) ?? "U"}
                    </div>
                  )}
                  <span className="hidden md:block text-sm max-w-[120px] truncate">
                    {user?.given_name ?? user?.name ?? user?.email}
                  </span>
                </button>

                {/* Dropdown */}
                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-[#1e1e32] border border-[#2e2e4a] rounded-lg shadow-xl py-1 z-50">
                    <div className="px-4 py-2 border-b border-[#2e2e4a]">
                      <p className="text-white text-xs font-medium truncate">{user?.name}</p>
                      <p className="text-gray-500 text-[11px] truncate">{user?.email}</p>
                      {isAdmin && (
                        <span className="inline-block mt-1 text-[10px] bg-purple-800 text-purple-200 px-1.5 py-0.5 rounded">
                          Admin
                        </span>
                      )}
                    </div>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 w-full px-4 py-2 text-gray-300 hover:text-white hover:bg-white/10 text-xs transition-colors"
                      >
                        <LayoutDashboard className="w-3.5 h-3.5" />
                        Admin Dashboard
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 w-full px-4 py-2 text-red-400 hover:text-red-300 hover:bg-white/10 text-xs transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-1.5 text-gray-300 hover:text-white transition-colors"
              >
                <User className="w-5 h-5" />
                <span className="hidden md:block text-sm">Sign in</span>
              </Link>
            )
          )}

          {/* Mobile hamburger */}
          <button
            className="md:hidden text-gray-300 hover:text-white ml-1"
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-[#1a1a2e] border-t border-[#2e2e4a] px-4 pb-3">
          {isAuthenticated && !isAdmin && navLinks.map(({ label, to }) => (
            <Link
              key={label}
              to={to}
              onClick={() => setMobileOpen(false)}
              className="block text-gray-300 hover:text-white text-sm py-2 border-b border-[#2e2e4a]"
            >
              {label}
            </Link>
          ))}
          {isAdmin && (
            <Link
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className="block text-purple-300 hover:text-white text-sm py-2 border-b border-[#2e2e4a]"
            >
              Admin Panel
            </Link>
          )}
          {isAuthenticated && (
            <button
              onClick={handleLogout}
              className="block w-full text-left text-red-400 hover:text-red-300 text-sm py-2"
            >
              Sign out
            </button>
          )}
          {!isAuthenticated && (
            <Link
              to="/login"
              onClick={() => setMobileOpen(false)}
              className="block text-gray-300 hover:text-white text-sm py-2"
            >
              Sign in
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}
