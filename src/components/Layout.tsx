import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import CartPanel from './CartPanel'

export default function Layout() {
  return (
    <div className="min-h-screen bg-stone-900 text-stone-100">
      <Navbar />
      <main className="pt-16 md:pt-20">
        <Outlet />
      </main>
      <Footer />
      <CartPanel />
    </div>
  )
}
