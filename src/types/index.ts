export type Role = 'customer' | 'admin'

export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled'

export type DeliveryMethod = 'delivery' | 'pickup'

export interface Profile {
  id: string
  email: string | null
  full_name: string | null
  role: Role
  phone: string | null
  address: string | null
  created_at: string
  updated_at: string
}

export interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  created_at: string
}

export interface Product {
  id: string
  name: string
  description: string | null
  price: number
  image_url: string | null
  category_id: string | null
  stock: number
  featured: boolean
  created_at: string
  updated_at: string
  categories?: Category | null
}

export interface CartItem {
  product: Product
  quantity: number
}

export interface Order {
  id: string
  user_id: string
  status: OrderStatus
  total: number
  delivery_method: DeliveryMethod
  delivery_address: string | null
  phone: string | null
  notes: string | null
  created_at: string
  updated_at: string
  order_items?: OrderItem[]
}

export interface OrderItem {
  id: string
  order_id: string
  product_id: string
  quantity: number
  price: number
  products?: Product | null
}
