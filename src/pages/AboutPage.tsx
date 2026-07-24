import { Coffee, Heart, Users, Award } from "lucide-react";

const stats = [
  { icon: Coffee, value: "50+", label: "Variedades de café" },
  { icon: Users, value: "10K+", label: "Clientes felices" },
  { icon: Heart, value: "5K+", label: "Pedidos entregados" },
  { icon: Award, value: "12+", label: "Premios ganados" },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-20">
          <span className="text-amber-400 font-medium text-sm tracking-widest uppercase">
            Nuestra historia
          </span>
          <h1 className="text-4xl md:text-6xl font-bold text-white mt-4 mb-6">
            Desde el grano hasta la taza
          </h1>
          <p className="text-stone-400 text-lg max-w-2xl mx-auto leading-relaxed">
            Coffee Dream nació de una idea sencilla: todos merecen una excelente
            taza de café. Lo que comenzó como una pequeña tostadora en casa se
            convirtió en una comunidad de amantes del café unida por la pasión
            por la calidad.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-20">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.label}
                className="text-center p-8 rounded-2xl bg-stone-800/30 border border-stone-700/50"
              >
                <Icon className="w-8 h-8 text-amber-400 mx-auto mb-4" />
                <div className="text-3xl font-bold text-white mb-1">
                  {s.value}
                </div>
                <div className="text-stone-400 text-sm">{s.label}</div>
              </div>
            );
          })}
        </div>

        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white">Nuestra misión</h2>
            <p className="text-stone-400 leading-relaxed">
              Seleccionamos los mejores granos de fincas sustentables de todo el
              mundo, los tostamos en pequeñas tandas con cuidado y los servimos
              con una sonrisa. Cada taza refleja nuestro compromiso con la
              calidad, la sostenibilidad y la comunidad.
            </p>
            <p className="text-stone-400 leading-relaxed">
              Ya sea que vengas por tu espresso matutino o que hagas un pedido
              en línea para recibirlo, te prometemos una experiencia que vale la
              pena disfrutar.
            </p>
          </div>
          <div className="relative">
            <div className="aspect-square rounded-3xl overflow-hidden bg-stone-800">
              <div className="w-full h-full bg-gradient-to-br from-amber-900/50 to-stone-900 flex items-center justify-center">
                <Coffee className="w-24 h-24 text-amber-500/50" />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-20 text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Visítanos hoy</h2>
          <p className="text-stone-400">
            Ven a probar la diferencia que marca la pasión.
          </p>
        </div>
      </div>
    </div>
  );
}
