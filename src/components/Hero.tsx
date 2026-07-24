import { Link } from "react-router-dom";
import { ArrowRight, Coffee } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-stone-950 via-stone-900 to-amber-950" />

      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-10 w-72 h-72 bg-amber-500 rounded-full blur-[128px]" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-amber-700 rounded-full blur-[128px]" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 text-center space-y-8">
        <div className="flex justify-center">
          <div className="p-4 bg-amber-500/10 rounded-2xl border border-amber-500/20">
            <Coffee className="w-16 h-16 text-amber-400" />
          </div>
        </div>

        <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold text-white tracking-tight">
          Prepara tu
          <span className="block text-amber-400">Sueño perfecto</span>
        </h1>

        <p className="text-lg md:text-xl text-stone-400 max-w-2xl mx-auto leading-relaxed">
          Café artesanal preparado con pasión. Desde el grano hasta la taza,
          cada sorbo cuenta una historia de calidad y dedicación.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-stone-950 px-8 py-4 rounded-xl font-semibold text-lg transition-all hover:scale-105"
          >
            Explora nuestro menú
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            to="/about"
            className="inline-flex items-center gap-2 border border-stone-700 hover:border-amber-500 text-stone-300 hover:text-amber-400 px-8 py-4 rounded-xl font-semibold text-lg transition-all"
          >
            Nuestra historia
          </Link>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-stone-900 to-transparent" />
    </section>
  );
}
