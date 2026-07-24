import { Link, useLocation } from "react-router-dom";
import { ShoppingCart, Coffee, User, LogOut, Menu, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useState, useCallback } from "react";

export default function Navbar() {
  const { user, profile, signOut } = useAuth();
  const { totalItems, toggleCart } = useCart();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = useCallback(
    (path: string) => location.pathname === path,
    [location.pathname],
  );

  const linkClass = (path: string) =>
    `transition-colors duration-200 ${
      isActive(path)
        ? "text-amber-400 font-semibold"
        : "text-stone-300 hover:text-amber-400"
    }`;

  const links = [
    { to: "/", label: "Inicio" },
    { to: "/products", label: "Productos" },
    { to: "/about", label: "Nosotros" },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-stone-950/90 backdrop-blur-md border-b border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link
            to="/"
            className="flex items-center gap-2 text-amber-400 font-bold text-xl"
          >
            <Coffee className="w-6 h-6" />
            <span className="hidden sm:inline">Coffee Dream</span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            {links.map((l) => (
              <Link key={l.to} to={l.to} className={linkClass(l.to)}>
                {l.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={toggleCart}
              className="relative p-2 text-stone-300 hover:text-amber-400 transition-colors"
              aria-label="Abrir carrito"
            >
              <ShoppingCart className="w-5 h-5" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-amber-500 text-stone-950 text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </button>

            {user ? (
              <div className="hidden md:flex items-center gap-3">
                {profile?.role === "admin" && (
                  <Link
                    to="/admin"
                    className={`text-sm px-3 py-1.5 rounded-lg border transition-colors ${
                      isActive("/admin")
                        ? "border-amber-500 text-amber-400 bg-amber-500/10"
                        : "border-stone-700 text-stone-300 hover:border-amber-500 hover:text-amber-400"
                    }`}
                  >
                    Admin
                  </Link>
                )}
                <Link
                  to="/profile"
                  className="p-2 text-stone-300 hover:text-amber-400 transition-colors"
                >
                  <User className="w-5 h-5" />
                </Link>
                <button
                  onClick={signOut}
                  className="p-2 text-stone-300 hover:text-red-400 transition-colors"
                  aria-label="Cerrar sesión"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden md:inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-stone-950 px-4 py-2 rounded-lg font-medium text-sm transition-colors"
              >
                <User className="w-4 h-4" />
                Iniciar sesión
              </Link>
            )}

            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="md:hidden p-2 text-stone-300 hover:text-amber-400"
              aria-label="Toggle menu"
            >
              {mobileOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-stone-800 bg-stone-950">
          <div className="px-4 py-4 space-y-3">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setMobileOpen(false)}
                className={`block py-2 ${linkClass(l.to)}`}
              >
                {l.label}
              </Link>
            ))}
            {user ? (
              <>
                {profile?.role === "admin" && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="block py-2 text-stone-300 hover:text-amber-400"
                  >
                    Panel de admin
                  </Link>
                )}
                <button
                  onClick={() => {
                    signOut();
                    setMobileOpen(false);
                  }}
                  className="block py-2 text-stone-300 hover:text-red-400 w-full text-left"
                >
                  Cerrar sesión
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="block py-2 text-amber-400 font-medium"
              >
                Iniciar sesión
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
