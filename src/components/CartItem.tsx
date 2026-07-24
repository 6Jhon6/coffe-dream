import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "../context/CartContext";
import type { CartItem as CartItemType } from "../types";

export default function CartItem({ item }: { item: CartItemType }) {
  const { updateQuantity, removeItem } = useCart();

  return (
    <div className="flex gap-4 p-3 bg-stone-800/50 rounded-xl border border-stone-700/50">
      <img
        src={item.product.image_url || ""}
        alt={item.product.name}
        className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
      />

      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-medium text-white truncate">
          {item.product.name}
        </h4>
        <p className="text-amber-400 font-semibold text-sm mt-1">
          ${(item.product.price * item.quantity).toFixed(2)}
        </p>

        <div className="flex items-center gap-2 mt-2">
          <button
            onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
            className="p-1 rounded bg-stone-700 hover:bg-stone-600 text-stone-300 transition-colors"
            aria-label="Disminuir cantidad"
          >
            <Minus className="w-3 h-3" />
          </button>
          <span className="text-sm font-medium text-white w-6 text-center">
            {item.quantity}
          </span>
          <button
            onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
            className="p-1 rounded bg-stone-700 hover:bg-stone-600 text-stone-300 transition-colors"
            aria-label="Aumentar cantidad"
          >
            <Plus className="w-3 h-3" />
          </button>
          <button
            onClick={() => removeItem(item.product.id)}
            className="ml-auto p-1 text-stone-500 hover:text-red-400 transition-colors"
            aria-label="Eliminar producto"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
