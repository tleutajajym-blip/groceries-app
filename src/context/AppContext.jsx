import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [cartJson, favJson] = await Promise.all([
          AsyncStorage.getItem('cart'),
          AsyncStorage.getItem('favorites'),
        ]);
        if (cartJson) setCart(JSON.parse(cartJson));
        if (favJson) setFavorites(JSON.parse(favJson));
      } catch (_) {}
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem('cart', JSON.stringify(cart)).catch(() => {});
  }, [cart, loaded]);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem('favorites', JSON.stringify(favorites)).catch(() => {});
  }, [favorites, loaded]);

  function addToCart(product) {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.id === product.id ? { ...i, quantity: i.quantity + (product.quantity || 1) } : i
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          size: product.unit || '1 pcs',
          price: parseFloat(String(product.price).replace(/[^0-9.]/g, '')) || 0,
          image: product.image,
          quantity: product.quantity || 1,
        },
      ];
    });
  }

  function removeFromCart(id) {
    setCart((prev) => prev.filter((i) => i.id !== id));
  }

  function updateQty(id, qty) {
    if (qty < 1) return removeFromCart(id);
    setCart((prev) => prev.map((i) => (i.id === id ? { ...i, quantity: qty } : i)));
  }

  function clearCart() {
    setCart([]);
  }

  function toggleFavorite(product) {
    setFavorites((prev) => {
      const exists = prev.find((i) => i.id === product.id);
      return exists ? prev.filter((i) => i.id !== product.id) : [...prev, product];
    });
  }

  function isFavorite(id) {
    return favorites.some((i) => i.id === id);
  }

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <AppContext.Provider
      value={{ cart, favorites, cartCount, addToCart, removeFromCart, updateQty, clearCart, toggleFavorite, isFavorite }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
