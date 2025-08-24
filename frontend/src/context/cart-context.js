"use client";

import { createContext, useState, useEffect } from "react";

export const CartContext = createContext(null);

export const CartProvider = (props) => {
  const [isMounted, setIsMounted] = useState(false);

  const [cartItems, setCartItems] = useState([])

  useEffect (() =>{
try {
      const saved = localStorage.getItem("cart");
      if (saved) {
        setCartItems(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Failed to parse cart from localStorage", e);
      return [];
    }finally {
      setIsMounted(true);
    }
  }, []);
    

  useEffect(() => {
    if (isMounted) {
      localStorage.setItem("cart", JSON.stringify(cartItems));
    }
  }, [cartItems, isMounted]);

  function addToCart(product) {
    setCartItems((prev) => {
      const index = prev.findIndex((i) => i.id === product.id);
      if (index !== -1) {
        const updated = prev.map((item, i) =>
          i === index ? { ...item, quantity: item.quantity + 1 } : item
        );
        return updated;
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  }

  function incrementCartItem(id) {
    setCartItems((prev) => {
      return prev.map((item) =>
        item.id === id
          ? { ...item, quantity: Number(item.quantity) + 1 }
          : item
      );
    });
  }

  function decrementCartItem(id) {
    setCartItems((prev) => {
      return prev.reduce((a, item) => {
        if (item.id === id) {
          const newQuantity = Number(item.quantity) - 1;
          if (newQuantity > 0) {
            a.push({ ...item, quantity: newQuantity });
          }
        } else {
          a.push(item);
        }
        return a;
      }, []);
    });
  }

  function removeFromCart(id) {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  }

  function clearCart() {
    setCartItems([]);
  }

   function getCartCount() {
    if (!isMounted) {
      return 0;
    }
    return cartItems.reduce((a, item) => a + Number(item.quantity), 0);
  }

  function getTotalPrice() {
    if (!isMounted) {
      return 0;
    }
    return cartItems.reduce(
      (a, item) => a + Number(item.price) * Number(item.quantity),
      0
    );
  }

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        incrementCartItem,
        decrementCartItem,
        removeFromCart,
        clearCart,
        getCartCount,
        getTotalPrice,
      }}
    >
      {props.children}
    </CartContext.Provider>
  );
};
