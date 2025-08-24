"use client";
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import OrderSummaryCard from "@/app/components/OrderSummaryCard";
import { fetchOrderById, updateOrderStatus } from "@/utils/orders"; // You must create these utils
import { useAuth } from "@/context/auth-context";

export default function OrderSummaryPage() {
  const { id } = useParams();
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [order, setOrder] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState(null);

  // Fetch order by ID
  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/");
      return;
    }

    async function loadOrder() {
      try {
        const fetchedOrder = await fetchOrderById(id);
        setOrder(fetchedOrder);
      } catch (err) {
        console.error("Failed to fetch order:", err);
        setError("Order not found or you are not authorized.");
      }
    }

    loadOrder();
  }, [id, isAuthenticated, router]);

  const handleUpdateOrderStatus = async (newStatus) => {
    try {
      setIsUpdating(true);
      const updated = await updateOrderStatus(id, newStatus);
      setOrder({ ...order, status: updated.status }); // Update local state
    } catch (err) {
      console.error("Failed to update order:", err);
      setError("Could not update order status.");
    } finally {
      setIsUpdating(false);
    }
  };

  if (error) return <div className="text-center text-red-500 mt-10">{error}</div>;
  if (!order) return <div className="text-center mt-10">Loading...</div>;

  const canConfirm = order.status === "pending";
  const canCancel = order.status === "pending" || order.status === "confirmed";

  return (
    <div className="max-w-4xl mx-auto p-4">
      
      <OrderSummaryCard
        order={order}
        displayItems={order.order_items}
        isUpdating={isUpdating}
        canCancel={canCancel}
        canConfirm={canConfirm}
        onStatusChange={handleUpdateOrderStatus}
      />
    </div>
  );
}
