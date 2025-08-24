import {
  Card,
  CardTitle,
  CardHeader,
  CardDescription,
  CardContent,
  CardFooter
} from "@/components/ui/card";
import ProductDisplayCard from "./ProductDisplayCard";
import ConfirmOrderDialog from "./ConfirmOrderDialog";
import CancelOrderDialog from "./CancelOrderDialog";
export default function OrderSummaryCard({
  order,
  displayItems,
  isUpdating,
  canConfirm,
  canCancel,
  onStatusChange,
}) {
  const getStatusColor = (status) => {
    switch (status) {
      case "pending": return "text-yellow-500";
      case "confirmed": return "text-blue-500";
      case "shipped": return "text-purple-500";
      case "delivered": return "text-green-600";
      case "cancelled": return "text-red-500";
      default: return "text-gray-500";
    }
  };

  const calculateOrderTotal = (items) =>
    items.reduce((sum, item) => sum + item.quantity * parseFloat(item.price_at_order), 0);

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle>Order #{order.id}</CardTitle>
        <CardDescription className="flex justify-between items-center">
          <span>Date: {new Date(order.created_at).toLocaleDateString()}</span>
          <span className={`font-semibold ${getStatusColor(order.status)}`}>
            Status: {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
          </span>
        </CardDescription>
        {order.user && (
          <p className="text-sm text-gray-600">
            Ordered by: {order.user.username} ({order.user.email})
          </p>
        )}
        <p className="text-sm text-gray-600">
          Last Updated: {new Date(order.updated_at).toLocaleString()}
        </p>
      </CardHeader>

      <CardContent>
        <h4 className="font-semibold mb-3 text-lg">Order Items:</h4>
        <div className="flex flex-col gap-4">
          {displayItems.length === 0 ? (
            <p className="text-center text-gray-500">No items in this order.</p>
          ) : (
            displayItems.map((item) => (
              <ProductDisplayCard
                key={item.product || `deleted-${item.id}`}
                layout="horizontal"
                showStock={false}
                product={{
                  id: item.product,
                  name: item.product_detail?.name || "Deleted Product",
                  price: parseFloat(item.price_at_order).toFixed(2),
                  url: item.product_detail?.image || null,
                  category_name:
                    item.product_detail?.category_name ||
                    item.product_detail?.category?.name,
                  stock_quantity: -1,
                }}
              >
                <p className="text-lg font-semibold text-gray-700">
                  Quantity: {item.quantity}
                </p>
              </ProductDisplayCard>
            ))
          )}
        </div>

        <div className="mt-6 text-right font-bold text-2xl">
          Total: ${calculateOrderTotal(displayItems).toFixed(2)}
        </div>
      </CardContent>

      <CardFooter className="flex flex-col sm:flex-row justify-end gap-2 mt-4">
        {canConfirm && (
          <ConfirmOrderDialog
            orderId={order.id}
            onConfirm={() => onStatusChange("confirmed")}
            isLoading={isUpdating}
          />
        )}
        {canCancel && (
          <CancelOrderDialog
            orderId={order.id}
            onConfirm={() => onStatusChange("cancelled")}
            isLoading={isUpdating}
          />
        )}
      </CardFooter>
    </Card>
  );
}
