import { useEffect, useState } from "react";
import { supabase } from "../../utils/supabase";
import type { Product } from "../types";
import Hero from "../components/Hero";
import ProductCard from "../components/ProductCard";
import { Link } from "react-router-dom";
import { ArrowRight, Star, Truck, Coffee, Shield } from "lucide-react";

const features = [
  {
    icon: Coffee,
    title: "Café premium",
    description: "Seleccionado de las mejores fincas del mundo",
  },
  {
    icon: Star,
    title: "Tostado experto",
    description: "Tostado en pequeñas tandas para un sabor perfecto",
  },
  {
    icon: Truck,
    title: "Entrega rápida",
    description: "Envío gratis en pedidos mayores a $20",
  },
  {
    icon: Shield,
    title: "Garantía de calidad",
    description: "¿No estás satisfecho? Lo solucionamos",
  },
];

export default function Home() {
  const [featured, setFeatured] = useState<Product[]>([]);

  useEffect(() => {
    supabase
      .from("products")
      .select("*, categories(*)")
      .eq("featured", true)
      .limit(4)
      .then(({ data }) => {
        if (data) setFeatured(data as unknown as Product[]);
      });
  }, []);

  return (
    <div>
      <Hero />

      <section className="py-20 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-stone-900 via-stone-900/50 to-stone-900" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-amber-400 font-medium text-sm tracking-widest uppercase">
              ¿Por qué elegirnos?
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-white mt-3">
              Elaborado con perfección
            </h2>
            <p className="text-stone-400 mt-4 max-w-xl mx-auto">
              Cada taza cuenta una historia de calidad, pasión y dedicación al
              arte del café.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="text-center p-6 rounded-2xl bg-stone-800/30 border border-stone-700/50 hover:border-amber-500/30 transition-all"
                >
                  <div className="inline-flex p-3 bg-amber-500/10 rounded-xl mb-4">
                    <Icon className="w-6 h-6 text-amber-400" />
                  </div>
                  <h3 className="text-white font-semibold mb-2">{f.title}</h3>
                  <p className="text-stone-400 text-sm">{f.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="py-20 bg-stone-900/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-12">
              <div>
                <span className="text-amber-400 font-medium text-sm tracking-widest uppercase">
                  Destacados
                </span>
                <h2 className="text-3xl md:text-4xl font-bold text-white mt-3">
                  Productos populares
                </h2>
              </div>
              <Link
                to="/products"
                className="hidden sm:inline-flex items-center gap-2 text-amber-400 hover:text-amber-300 font-medium transition-colors"
              >
                Ver todo
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featured.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>

            <div className="mt-8 text-center sm:hidden">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 text-amber-400 hover:text-amber-300 font-medium"
              >
                Ver todos los productos
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-amber-600 to-amber-800" />
            <div className="relative px-8 py-16 md:py-24 text-center">
              <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
                ¿Listo para la taza perfecta?
              </h2>
              <p className="text-amber-100 text-lg max-w-xl mx-auto mb-8">
                Únete a nuestra comunidad de amantes del café y obtén 10% de
                descuento en tu primer pedido.
              </p>
              <Link
                to="/products"
                className="inline-flex items-center gap-2 bg-white text-amber-800 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-amber-50 transition-all hover:scale-105"
              >
                Pedir ahora
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
