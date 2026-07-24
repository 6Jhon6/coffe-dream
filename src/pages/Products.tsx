import { useEffect, useState, useMemo } from "react";
import { supabase } from "../../utils/supabase";
import type { Product, Category } from "../types";
import ProductCard from "../components/ProductCard";
import LoadingSpinner from "../components/LoadingSpinner";
import { Search } from "lucide-react";

const ALL_CATEGORY = {
  id: "all",
  name: "Todos",
  slug: "all",
  description: null,
  created_at: "",
};

export default function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      supabase
        .from("products")
        .select("*, categories(*)")
        .order("created_at", { ascending: false }),
      supabase.from("categories").select("*").order("name"),
    ]).then(([p, c]) => {
      if (p.data) setProducts(p.data as unknown as Product[]);
      if (c.data) setCategories(c.data as Category[]);
      setLoading(false);
    });
  }, []);

  const filtered = useMemo(() => {
    let result = products;
    if (selectedCategory !== "all") {
      result = result.filter((p) => p.category_id === selectedCategory);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q),
      );
    }
    return result;
  }, [products, selectedCategory, search]);

  const allCategories = [ALL_CATEGORY, ...categories];

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="text-amber-400 font-medium text-sm tracking-widest uppercase">
            Nuestro menú
          </span>
          <h1 className="text-4xl md:text-5xl font-bold text-white mt-3">
            Descubre tu café perfecto
          </h1>
          <p className="text-stone-400 mt-4 max-w-xl mx-auto">
            Desde un espresso clásico hasta lattes especiales, encuentra tu
            nuevo favorito.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4 mb-10">
          <div className="relative flex-1 w-full max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500" />
            <input
              type="text"
              placeholder="Buscar productos..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-stone-800 border border-stone-700 rounded-xl text-white placeholder-stone-500 focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-10">
          {allCategories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${
                selectedCategory === cat.id
                  ? "bg-amber-500 text-stone-950"
                  : "bg-stone-800 text-stone-400 hover:text-white hover:bg-stone-700"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingSpinner className="h-64" />
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-stone-500">
            <p className="text-lg">No se encontraron productos</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
