
import React, { useContext } from "react";
import { Button } from "@/components/ui/button";

import { CartContext } from "@/context/cart-context";
import { MinusIcon, PlusIcon, TrashIcon } from "lucide-react";
import ProductDisplayCard from "./ProductDisplayCard";
function CartItem({ item }) {
  const { incrementCartItem, decrementCartItem, removeFromCart } =
    useContext(CartContext);

    //we ll pass showStock = {false} because we dont need to show stock
  return (
    <ProductDisplayCard layout="horizontal"  product={item} showStock={false}>
  <div className="flex gap-4 w-full justify-between items-center">
    {/* Quantity Control */}
    <div className="flex items-center gap-2">
      <Button onClick={() => decrementCartItem(item.id)} variant="outline" size="sm">
        <MinusIcon/>
      </Button>
      <span>{item.quantity}</span>
      <Button onClick={() => incrementCartItem(item.id)} variant="outline" size="sm">
        <PlusIcon/>
      </Button>
    </div>

    {/* Remove and Total */}
    <div className="flex flex-col items-end text-sm">
      <Button
        onClick={() => removeFromCart(item.id)}
        variant="ghost"
        size="icon"
        className="text-red-500"
      >
        <TrashIcon/>
      </Button>
      <span className="font-semibold">
        ${(item.price * item.quantity).toFixed(2)}
      </span>
    </div>
  </div>
</ProductDisplayCard>
  );
}

export default CartItem;