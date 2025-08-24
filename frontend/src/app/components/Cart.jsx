
import React, { useContext } from "react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { CartContext } from "@/context/cart-context";
import { Button } from "@/components/ui/button";
import CartItem from "@/app/components/CartItem";
import { createOrder } from "@/utils/orders";
import {useAuth} from "@/context/auth-context"
import { useRouter } from "next/navigation";
function Cart() {
  const {
    cartItems,
    getTotalPrice,
    getCartCount,
    clearCart,
  } = useContext(CartContext);
const { isAuthenticated } = useAuth();
  const router = useRouter();

const handleOrderNow = async () =>{
  if(!isAuthenticated){
    router.push("/")
  }

  if (cartItems.length === 0){
    return;
  }

  try{
  const orderData = {
    items: cartItems.map((item) => ({
      product : item.id,
      quantity: item.quantity
    }))
  }
  await createOrder(orderData);
  clearCart();
  router.push("/orders");
  }catch(err){
    console.error("Order creation error:", err);
  }

}

  return (
    <div className="cart">
      <Drawer>
        <DrawerTrigger asChild>
          <div className="relative cursor-pointer">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="1.5"
              stroke="currentColor"
              className="h-6 w-6 text-gray-600"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z"
              />
            </svg>
            {getCartCount() > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {getCartCount()}
              </span>
            )}
          </div>
        </DrawerTrigger>
        <DrawerContent className="h-screen max-w-md ml-auto overflow-hidden flex flex-col">
          <DrawerHeader>
            <DrawerTitle>Cart</DrawerTitle>
            <DrawerDescription>Your shopping cart</DrawerDescription>
          </DrawerHeader>
          <div className="flex-1 overflow-y-auto px-4">
            {cartItems.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center mt-4">
                Your cart is empty.
              </p>
            ) : (
              cartItems.map((item) => <CartItem key={item.id} item={item} />)
            )}
          </div>
          {cartItems.length > 0 && (
            <div className="px-4 py-2 font-semibold text-right">
              Total: ${getTotalPrice().toFixed(2)}
            </div>
          )}
          <DrawerFooter>
            <Button variant="ghost" onClick={clearCart}>
              Clear Cart
            </Button>
            <Button onClick={handleOrderNow} disabled={cartItems.length === 0}>Order Now</Button>
            <DrawerClose asChild>
              <Button variant="outline">Cancel</Button>
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  );
}

export default Cart;
