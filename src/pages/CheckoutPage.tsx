import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../../utils/supabase";
import { CreditCard, Truck, Store } from "lucide-react";

export default function CheckoutPage() {
  const { items, totalPrice, deliveryMethod, clearCart, setDeliveryMethod } =
    useCart();
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [address, setAddress] = useState(profile?.address || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [notes, setNotes] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (items.length === 0) return;

      setLoading(true);
      setError("");

      const { error: orderError } = await supabase.rpc("place_order", {
        p_items: items.map((i) => ({
          product_id: i.product.id,
          quantity: i.quantity,
          price: i.product.price,
        })),
        p_total: totalPrice,
        p_delivery_method: deliveryMethod,
        p_delivery_address: deliveryMethod === "delivery" ? address : null,
        p_phone: phone,
        p_notes: notes,
      });

      setLoading(false);

      if (orderError) {
        setError(orderError.message);
      } else {
        setSuccess(true);
        clearCart();
      }
    },
    [items, totalPrice, deliveryMethod, address, phone, notes, clearCart],
  );

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center py-20 px-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <CreditCard className="w-8 h-8 text-green-400" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-4">
            ¡Pedido realizado!
          </h1>
          <p className="text-stone-400 mb-8">
            Gracias por tu pedido. ¡Lo prepararemos enseguida!
          </p>
          <button
            onClick={() => navigate("/products")}
            className="bg-amber-500 hover:bg-amber-400 text-stone-950 px-8 py-3 rounded-xl font-semibold transition-all"
          >
            Seguir comprando
          </button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    navigate("/products");
    return null;
  }

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-white mb-8">Finalizar compra</h1>

        <form onSubmit={handleSubmit} className="space-y-8">
          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
              {error}
            </div>
          )}

          <div className="bg-stone-800/50 rounded-2xl p-6 border border-stone-700/50 space-y-4">
            <h2 className="text-xl font-semibold text-white">
              Método de entrega
            </h2>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setDeliveryMethod("pickup")}
                className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-xl text-sm font-medium transition-all ${
                  deliveryMethod === "pickup"
                    ? "bg-amber-500 text-stone-950"
                    : "bg-stone-800 text-stone-400 hover:text-white"
                }`}
              >
                <Store className="w-5 h-5" />
                Recoger
              </button>
              <button
                type="button"
                onClick={() => setDeliveryMethod("delivery")}
                className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-xl text-sm font-medium transition-all ${
                  deliveryMethod === "delivery"
                    ? "bg-amber-500 text-stone-950"
                    : "bg-stone-800 text-stone-400 hover:text-white"
                }`}
              >
                <Truck className="w-5 h-5" />
                Envío
              </button>
            </div>

            {deliveryMethod === "delivery" && (
              <div>
                <label className="block text-sm font-medium text-stone-300 mb-2">
                  Dirección de entrega
                </label>
                <textarea
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-4 py-3 bg-stone-800 border border-stone-700 rounded-xl text-white placeholder-stone-500 focus:outline-none focus:border-amber-500 transition-colors"
                  rows={3}
                  placeholder="123 Coffee Street, Brew City, 12345"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-stone-300 mb-2">
                Teléfono
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-3 bg-stone-800 border border-stone-700 rounded-xl text-white placeholder-stone-500 focus:outline-none focus:border-amber-500 transition-colors"
                placeholder="+1 (555) 123-4567"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-300 mb-2">
                Notas del pedido (opcional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-4 py-3 bg-stone-800 border border-stone-700 rounded-xl text-white placeholder-stone-500 focus:outline-none focus:border-amber-500 transition-colors"
                rows={2}
                placeholder="¿Alguna solicitud especial?"
              />
            </div>
          </div>

          <div className="bg-stone-800/50 rounded-2xl p-6 border border-stone-700/50 space-y-4">
            <h2 className="text-xl font-semibold text-white">Pago</h2>

            <div>
              <label className="block text-sm font-medium text-stone-300 mb-2">
                Número de tarjeta
              </label>
              <input
                type="text"
                required
                value={cardNumber}
                onChange={(e) =>
                  setCardNumber(e.target.value.replace(/\D/g, "").slice(0, 16))
                }
                className="w-full px-4 py-3 bg-stone-800 border border-stone-700 rounded-xl text-white placeholder-stone-500 focus:outline-none focus:border-amber-500 transition-colors"
                placeholder="4242 4242 4242 4242"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-stone-300 mb-2">
                  Vencimiento
                </label>
                <input
                  type="text"
                  required
                  value={cardExpiry}
                  onChange={(e) =>
                    setCardExpiry(
                      e.target.value
                        .replace(/\D/g, "")
                        .slice(0, 4)
                        .replace(/(\d{2})(?=\d)/, "$1/"),
                    )
                  }
                  className="w-full px-4 py-3 bg-stone-800 border border-stone-700 rounded-xl text-white placeholder-stone-500 focus:outline-none focus:border-amber-500 transition-colors"
                  placeholder="MM/YY"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-300 mb-2">
                  CVC
                </label>
                <input
                  type="text"
                  required
                  value={cardCvc}
                  onChange={(e) =>
                    setCardCvc(e.target.value.replace(/\D/g, "").slice(0, 3))
                  }
                  className="w-full px-4 py-3 bg-stone-800 border border-stone-700 rounded-xl text-white placeholder-stone-500 focus:outline-none focus:border-amber-500 transition-colors"
                  placeholder="123"
                />
              </div>
            </div>
          </div>

          <div className="bg-stone-800/50 rounded-2xl p-6 border border-stone-700/50">
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.product.id}
                  className="flex justify-between text-sm"
                >
                  <span className="text-stone-400">
                    {item.product.name} x{item.quantity}
                  </span>
                  <span className="text-white font-medium">
                    S/ {(item.product.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
              <div className="border-t border-stone-700 pt-3 flex justify-between">
                <span className="text-white font-semibold">Total</span>
                <span className="text-amber-400 font-bold text-lg">
                  S/ {totalPrice.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-stone-950 font-semibold text-lg rounded-xl transition-all"
          >
            {loading ? "Procesando..." : `Pagar $${totalPrice.toFixed(2)}`}
          </button>
        </form>
      </div>
    </div>
  );
}
