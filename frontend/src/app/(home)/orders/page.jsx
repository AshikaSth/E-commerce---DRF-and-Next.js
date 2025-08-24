// app/orders/page.jsx
"use client";
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { fetchOrders } from '@/utils/orders'; // Make sure this utility exists
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ShoppingCart } from 'lucide-react'; // For header icon

export default function OrdersPage() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({ nextPage: null, prevPage: null, totalCount: 0 });

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/');
      return;
    }

    async function getOrders() {
      try {
        setLoading(true);
        const { orders: fetchedOrdersArray, nextPage, prevPage, totalCount } = await fetchOrders();
        setOrders(fetchedOrdersArray);
        setPagination({ nextPage, prevPage, totalCount });
      } catch (err) {
        console.error("Failed to fetch orders:", err);
        setError("Failed to load orders. Please try again.");
        if (err.response && err.response.status === 401) {
          router.push('/'); 
        }
      } finally {
        setLoading(false);
      }
    }
    getOrders();
  }, [isAuthenticated, router]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'text-yellow-600';
      case 'confirmed': return 'text-blue-600';
      case 'shipped': return 'text-purple-600';
      case 'delivered': return 'text-green-600';
      case 'cancelled': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const calculateOrderTotal = (orderItems) => {
    return orderItems.reduce((sum, item) => sum + (parseFloat(item.price_at_order || item.product_detail?.price || 0) * item.quantity), 0);
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading orders...</div>;
  }

  if (error) {
    return <div className="min-h-screen flex items-center justify-center text-red-600">{error}</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <header className="bg-white shadow-sm p-4 rounded-lg mb-8">
        <div className="flex justify-between items-center max-w-7xl mx-auto">
          <div className="flex items-center">
            <ShoppingCart className="h-8 w-8 text-blue-500" />
            <h1 className="text-2xl font-bold text-gray-900 ml-2">Your Orders</h1>
          </div>
          <Button asChild variant="outline">
            <Link href="/">Shop Home</Link>
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto">
        <h2 className="text-3xl font-bold text-gray-900 mb-6 text-center">All Your Orders</h2>
        {orders.length === 0 ? (
          <p className="text-center text-gray-600">You haven't placed any orders yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {orders.map(order => (
              <Card key={order.id} className="flex flex-col">
                <CardHeader>
                  <CardTitle>Order #{order.id}</CardTitle>
                  <CardDescription className="flex justify-between items-center">
                    <span>Date: {new Date(order.created_at).toLocaleDateString()}</span>
                    <span className={`font-semibold ${getStatusColor(order.status)}`}>
                      Status: {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </span>
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                  <h4 className="font-semibold mb-2">Items:</h4>
                  <ul className="list-disc pl-5 text-sm text-gray-700 space-y-1">
                    {order.order_items.map(item => (
                      <li key={item.product || `deleted-${item.id}`}>
                        {item.product_detail?.name || 'Deleted Product'} x {item.quantity} @ ${parseFloat(item.price_at_order).toFixed(2)}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 text-right font-bold text-lg">
                    Total: ${calculateOrderTotal(order.order_items).toFixed(2)}
                  </div>
                </CardContent>
                <CardFooter className="mt-auto flex justify-end">
                  <Link href={`/orders/${order.id}/summary/`} passHref>
                    <Button variant="outline">View Details</Button>
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}