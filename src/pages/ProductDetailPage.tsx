import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "../../utils/supabase";
import type { Product } from "../types";
import { useCart } from "../context/CartContext";
import ProductCard from "../components/ProductCard";
import LoadingSpinner from "../components/LoadingSpinner";
import { ShoppingCart, Minus, Plus, ArrowLeft } from "lucide-react";

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { addItem } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    supabase
      .from("products")
      .select("*, categories(*)")
      .eq("id", id)
      .single()
      .then(({ data }) => {
        if (data) {
          const p = data as unknown as Product;
          setProduct(p);
          supabase
            .from("products")
            .select("*, categories(*)")
            .eq("category_id", p.category_id)
            .neq("id", id)
            .limit(4)
            .then(({ data: relatedData }) => {
              if (relatedData) setRelated(relatedData as unknown as Product[]);
            });
        }
        setLoading(false);
      });
  }, [id]);

  if (loading) return <LoadingSpinner className="h-96" />;

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-stone-400 text-lg">No se encontró el producto</p>
        <Link
          to="/products"
          className="text-amber-400 hover:text-amber-300 font-medium"
        >
          Volver a productos
        </Link>
      </div>
    );
  }

  const price = product.price * quantity;

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          to="/products"
          className="inline-flex items-center gap-2 text-stone-400 hover:text-amber-400 transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver a productos
        </Link>

        <div className="grid md:grid-cols-2 gap-12 mb-20">
          <div className="aspect-square rounded-3xl overflow-hidden bg-stone-800">
            <img
              src={product.image_url || ""}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex flex-col justify-center space-y-6">
            {product.categories && (
              <span className="text-amber-400 text-sm font-medium">
                {product.categories.name}
              </span>
            )}

            <h1 className="text-4xl md:text-5xl font-bold text-white">
              {product.name}
            </h1>

            <p className="text-stone-400 text-lg leading-relaxed">
              {product.description}
            </p>

            <div className="text-3xl font-bold text-amber-400">
              S/ {product.price.toFixed(2)}
            </div>

            <div className="flex items-center gap-4">
              <span className="text-stone-300 font-medium">Cantidad:</span>
              <div className="flex items-center gap-3 bg-stone-800 rounded-xl p-1">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2 rounded-lg hover:bg-stone-700 text-stone-300 transition-colors"
                  aria-label="Disminuir cantidad"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="text-white font-semibold w-8 text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity((q) => q + 1)}
                  className="p-2 rounded-lg hover:bg-stone-700 text-stone-300 transition-colors"
                  aria-label="Aumentar cantidad"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="text-lg text-stone-400">
              Total:{" "}
              <span className="text-amber-400 font-bold">
                S/ {price.toFixed(2)}
              </span>
            </div>

            <button
              onClick={() => addItem(product, quantity)}
              className="inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-stone-950 px-8 py-4 rounded-xl font-semibold text-lg transition-all hover:scale-105"
            >
              <ShoppingCart className="w-5 h-5" />
              Agregar al carrito
            </button>
          </div>
        </div>

        {related.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-white mb-8">
              También te puede interesar
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
