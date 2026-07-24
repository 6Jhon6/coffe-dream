import { Link } from "react-router-dom";
import { Plus, Eye } from "lucide-react";
import { useCart } from "../context/CartContext";
import type { Product } from "../types";
import { memo } from "react";

interface ProductCardProps {
  product: Product;
}

function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();

  return (
    <div className="group bg-stone-800/50 rounded-2xl border border-stone-700/50 overflow-hidden hover:border-amber-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-amber-500/5">
      <Link to={`/products/${product.id}`} className="block">
        <div className="aspect-[4/3] overflow-hidden bg-stone-800">
          <img
            src={product.image_url || ""}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            loading="lazy"
          />
        </div>
      </Link>

      <div className="p-5 space-y-3">
        <Link to={`/products/${product.id}`}>
          <h3 className="text-lg font-semibold text-white group-hover:text-amber-400 transition-colors">
            {product.name}
          </h3>
        </Link>

        {product.description && (
          <p className="text-sm text-stone-400 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        )}

        <div className="flex items-center justify-between pt-2">
          <span className="text-xl font-bold text-amber-400">
            S/ {product.price.toFixed(2)}
          </span>

          <div className="flex gap-2">
            <Link
              to={`/products/${product.id}`}
              className="p-2 text-stone-400 hover:text-amber-400 transition-colors"
              aria-label="Ver detalles"
            >
              <Eye className="w-5 h-5" />
            </Link>
            <button
              onClick={() => addItem(product)}
              className="p-2 bg-amber-500 hover:bg-amber-400 text-stone-950 rounded-lg transition-colors"
              aria-label="Agregar al carrito"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default memo(ProductCard);
