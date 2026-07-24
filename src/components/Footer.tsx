import { Coffee, Mail, MapPin, Phone } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-stone-950 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-amber-400 font-bold text-lg">
              <Coffee className="w-6 h-6" />
              Coffee Dream
            </div>
            <p className="text-stone-400 text-sm leading-relaxed">
              Crafting the perfect cup since 2024. Artisanal coffee blends
              made with passion, served with a smile.
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="text-white font-semibold">Quick Links</h3>
            <ul className="space-y-2 text-sm text-stone-400">
              <li><a href="/" className="hover:text-amber-400 transition-colors">Home</a></li>
              <li><a href="/products" className="hover:text-amber-400 transition-colors">Products</a></li>
              <li><a href="/about" className="hover:text-amber-400 transition-colors">About Us</a></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="text-white font-semibold">Contact</h3>
            <ul className="space-y-2 text-sm text-stone-400">
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-amber-400" />
                123 Coffee Street, Brew City
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-amber-400" />
                +1 (555) 123-4567
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-amber-400" />
                hello@coffeedream.com
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-stone-800 mt-8 pt-8 text-center text-stone-500 text-sm">
          &copy; {new Date().getFullYear()} Coffee Dream. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
