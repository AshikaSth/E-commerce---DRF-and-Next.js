import React from "react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

export default function ProductDisplayCard({
  product,
  showStock = true,
  layout = "vertical", // or "horizontal"
  children }) {
    const isHorizontal = layout === "horizontal";
  return (
    <Card className={`flex ${isHorizontal ? "flex-row" : "flex-col"} p-4 gap-4 w-full`}>
      {/* IMAGE SECTION */}
      <div className={`${
          isHorizontal ? "w-40 h-40" : "w-full h-60"
        } flex-shrink-0 bg-gray-100 rounded-md overflow-hidden flex items-center justify-center`}>
        {product.url ? (
          <img
            src={product.url}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-gray-500 text-xs text-center">No Image Available</span>
        )}
      </div>

      {/* DETAILS + FOOTER */}
      <div className="flex flex-col justify-between flex-1">
        {/* Header */}
        <CardHeader className="p-0 pb-2">
          <CardTitle className="text-lg">{product.name}</CardTitle>
          <CardDescription className="text-sm text-gray-500">
            Category: {product.category_name || product.category?.name}
          </CardDescription>
        </CardHeader>

        {/* Price & Stock */}
        <CardContent className="p-0 text-sm space-y-1">
          <p className="font-semibold text-gray-800">Price: ${product.price}</p>
          {showStock &&
            (product.stock_quantity > 0 ? (
              <p className="text-green-600 font-medium">
                In Stock: {product.stock_quantity}
              </p>
            ) : (
              <p className="text-red-600 font-medium">Out of Stock</p>
            ))}
        </CardContent>

        {/* Footer (like buttons from CartItem) */}
        <CardFooter className="p-0 pt-3 flex items-center justify-between">
          {children}
        </CardFooter>
      </div>
    </Card>
  );
}
