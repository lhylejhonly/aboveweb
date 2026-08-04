import { useReducer, useState } from 'react';
import { CartContext } from './cartContextValue';

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'ADD': {
      const exists = state.find(i => i.id === action.item.id && i.size === action.item.size);
      if (exists) return state.map(i => i.id === action.item.id && i.size === action.item.size ? { ...i, qty: i.qty + action.item.qty } : i);
      return [...state, action.item];
    }
    case 'REMOVE': return state.filter(i => !(i.id === action.id && i.size === action.size));
    case 'UPDATE_QTY': return state.map(i => i.id === action.id && i.size === action.size ? { ...i, qty: action.qty } : i);
    case 'CLEAR': return [];
    default: return state;
  }
};

export const CartProvider = ({ children }) => {
  const [cart, dispatch] = useReducer(cartReducer, []);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlist, setWishlist] = useState([]);
  const [darkMode, setDarkMode] = useState(false);

  const addToCart = (item) => { dispatch({ type: 'ADD', item }); setCartOpen(true); };
  const removeFromCart = (id, size) => dispatch({ type: 'REMOVE', id, size });
  const updateQty = (id, size, qty) => qty < 1 ? removeFromCart(id, size) : dispatch({ type: 'UPDATE_QTY', id, size, qty });
  const toggleWishlist = (id) => setWishlist(w => w.includes(id) ? w.filter(i => i !== id) : [...w, id]);

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const cartTotal = cart.reduce((s, i) => s + i.price * i.qty, 0);

  return (
    <CartContext.Provider value={{ cart, dispatch, cartOpen, setCartOpen, addToCart, removeFromCart, updateQty, cartCount, cartTotal, wishlist, toggleWishlist, darkMode, setDarkMode }}>
      {children}
    </CartContext.Provider>
  );
};
