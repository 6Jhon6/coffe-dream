import { useCallback, useEffect } from "react";
import { Link } from "react-router-dom";
import { X, ShoppingBag, Truck, Store } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import CartItemComponent from "./CartItem";

export default function CartPanel() {
  const {
    items,
    isOpen,
    closeCart,
    totalItems,
    totalPrice,
    deliveryMethod,
    setDeliveryMethod,
    clearCart,
  } = useCart();
  const { user } = useAuth();

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    },
    [closeCart],
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, handleKeyDown]);

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-50 transition-opacity"
          onClick={closeCart}
        />
      )}

      <div
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-stone-900 border-l border-stone-800 z-50 transform transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-4 border-b border-stone-800">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-amber-400" />
              <h2 className="text-lg font-semibold text-white">Tu carrito</h2>
              <span className="text-sm text-stone-400">({totalItems})</span>
            </div>
            <button
              onClick={closeCart}
              className="p-2 text-stone-400 hover:text-white transition-colors"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {items.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-stone-500 gap-4 p-8">
              <ShoppingBag className="w-16 h-16" />
              <p className="text-lg">Tu carrito está vacío</p>
              <Link
                to="/products"
                onClick={closeCart}
                className="text-amber-400 hover:text-amber-300 font-medium"
              >
                Explorar productos
              </Link>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {items.map((item) => (
                  <CartItemComponent key={item.product.id} item={item} />
                ))}
              </div>

              <div className="border-t border-stone-800 p-4 space-y-4">
                <div className="flex gap-2">
                  <button
                    onClick={() => setDeliveryMethod("pickup")}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      deliveryMethod === "pickup"
                        ? "bg-amber-500 text-stone-950"
                        : "bg-stone-800 text-stone-400 hover:text-white"
                    }`}
                  >
                    <Store className="w-4 h-4" />
                    Recoger
                  </button>
                  <button
                    onClick={() => setDeliveryMethod("delivery")}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      deliveryMethod === "delivery"
                        ? "bg-amber-500 text-stone-950"
                        : "bg-stone-800 text-stone-400 hover:text-white"
                    }`}
                  >
                    <Truck className="w-4 h-4" />
                    Envío
                  </button>
                </div>

                <div className="flex items-center justify-between text-lg">
                  <span className="text-stone-400">Total</span>
                  <span className="font-bold text-amber-400 text-xl">
                    S/ {totalPrice.toFixed(2)}
                  </span>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={clearCart}
                    className="flex-1 py-3 rounded-xl border border-stone-700 text-stone-400 hover:text-white hover:border-stone-500 transition-all text-sm font-medium"
                  >
                    Limpiar
                  </button>
                  {user ? (
                    <Link
                      to="/checkout"
                      onClick={closeCart}
                      className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold text-center transition-all"
                    >
                      Pagar
                    </Link>
                  ) : (
                    <Link
                      to="/login"
                      onClick={closeCart}
                      className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold text-center transition-all"
                    >
                      Inicia sesión para pedir
                    </Link>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
