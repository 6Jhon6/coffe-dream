import { Coffee, Heart, Users, Award } from 'lucide-react'

const stats = [
  { icon: Coffee, value: '50+', label: 'Coffee Varieties' },
  { icon: Users, value: '10K+', label: 'Happy Customers' },
  { icon: Heart, value: '5K+', label: 'Orders Delivered' },
  { icon: Award, value: '12+', label: 'Awards Won' },
]

export default function AboutPage() {
  return (
    <div className="min-h-screen py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-20">
          <span className="text-amber-400 font-medium text-sm tracking-widest uppercase">
            Our Story
          </span>
          <h1 className="text-4xl md:text-6xl font-bold text-white mt-4 mb-6">
            From Bean to Cup
          </h1>
          <p className="text-stone-400 text-lg max-w-2xl mx-auto leading-relaxed">
            Coffee Dream was born from a simple idea: everyone deserves a great cup of coffee.
            What started as a small home roastery has grown into a community of coffee lovers
            united by a passion for quality.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-20">
          {stats.map(s => {
            const Icon = s.icon
            return (
              <div
                key={s.label}
                className="text-center p-8 rounded-2xl bg-stone-800/30 border border-stone-700/50"
              >
                <Icon className="w-8 h-8 text-amber-400 mx-auto mb-4" />
                <div className="text-3xl font-bold text-white mb-1">{s.value}</div>
                <div className="text-stone-400 text-sm">{s.label}</div>
              </div>
            )
          })}
        </div>

        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white">Our Mission</h2>
            <p className="text-stone-400 leading-relaxed">
              We source the finest beans from sustainable farms around the world,
              roast them in small batches to perfection, and serve them with a smile.
              Every cup we serve reflects our commitment to quality, sustainability,
              and community.
            </p>
            <p className="text-stone-400 leading-relaxed">
              Whether you are stopping by for your morning espresso or ordering
              online for delivery, we promise an experience thats worth savoring.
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
          <h2 className="text-2xl font-bold text-white mb-4">Visit Us Today</h2>
          <p className="text-stone-400">
            Come taste the difference that passion makes.
          </p>
        </div>
      </div>
    </div>
  )
}
