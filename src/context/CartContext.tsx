import { createContext, useContext, useReducer, useEffect, type ReactNode } from 'react'
import type { CartItem, Product, DeliveryMethod } from '../types'

interface CartState {
  items: CartItem[]
  isOpen: boolean
  deliveryMethod: DeliveryMethod
}

type CartAction =
  | { type: 'ADD_ITEM'; product: Product; quantity: number }
  | { type: 'REMOVE_ITEM'; productId: string }
  | { type: 'UPDATE_QUANTITY'; productId: string; quantity: number }
  | { type: 'CLEAR_CART' }
  | { type: 'TOGGLE_CART' }
  | { type: 'SET_DELIVERY_METHOD'; method: DeliveryMethod }
  | { type: 'LOAD_CART'; items: CartItem[] }

interface CartContextType extends CartState {
  addItem: (product: Product, quantity?: number) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  toggleCart: () => void
  closeCart: () => void
  setDeliveryMethod: (method: DeliveryMethod) => void
  totalItems: number
  totalPrice: number
}

const STORAGE_KEY = 'coffe-dream-cart-v1'

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD_ITEM': {
      const existing = state.items.find(i => i.product.id === action.product.id)
      if (existing) {
        return {
          ...state,
          items: state.items.map(i =>
            i.product.id === action.product.id
              ? { ...i, quantity: i.quantity + action.quantity }
              : i
          ),
        }
      }
      return {
        ...state,
        items: [...state.items, { product: action.product, quantity: action.quantity }],
      }
    }
    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter(i => i.product.id !== action.productId),
      }
    case 'UPDATE_QUANTITY':
      return {
        ...state,
        items: state.items.map(i =>
          i.product.id === action.productId
            ? { ...i, quantity: Math.max(1, action.quantity) }
            : i
        ),
      }
    case 'CLEAR_CART':
      return { ...state, items: [] }
    case 'TOGGLE_CART':
      return { ...state, isOpen: !state.isOpen }
    case 'SET_DELIVERY_METHOD':
      return { ...state, deliveryMethod: action.method }
    case 'LOAD_CART':
      return { ...state, items: action.items }
    default:
      return state
  }
}

const initialState: CartState = {
  items: [],
  isOpen: false,
  deliveryMethod: 'pickup',
}

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, initialState)

  useEffect(() => {
    const saved = loadCart()
    if (saved.length) {
      dispatch({ type: 'LOAD_CART', items: saved })
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items))
    } catch { /* storage full or unavailable */ }
  }, [state.items])

  const addItem = (product: Product, quantity = 1) => {
    dispatch({ type: 'ADD_ITEM', product, quantity })
    dispatch({ type: 'TOGGLE_CART' })
  }

  const removeItem = (productId: string) =>
    dispatch({ type: 'REMOVE_ITEM', productId })

  const updateQuantity = (productId: string, quantity: number) =>
    dispatch({ type: 'UPDATE_QUANTITY', productId, quantity })

  const clearCart = () => dispatch({ type: 'CLEAR_CART' })

  const toggleCart = () => dispatch({ type: 'TOGGLE_CART' })

  const closeCart = () => {
    if (state.isOpen) dispatch({ type: 'TOGGLE_CART' })
  }

  const setDeliveryMethod = (method: DeliveryMethod) =>
    dispatch({ type: 'SET_DELIVERY_METHOD', method })

  const totalItems = state.items.reduce((sum, i) => sum + i.quantity, 0)
  const totalPrice = state.items.reduce((sum, i) => sum + i.product.price * i.quantity, 0)

  return (
    <CartContext.Provider
      value={{
        ...state,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        toggleCart,
        closeCart,
        setDeliveryMethod,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

const CartContext = createContext<CartContextType | null>(null)

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
