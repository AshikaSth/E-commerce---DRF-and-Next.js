

import {axiosAuth} from "./axiosAuth"; 

export const createOrder = async (orderData) => {
  try {
    const response = await axiosAuth.post("/orders/", orderData);
    return response.data;
  } catch (error) {
    console.error("Error creating order:", error.response?.data || error.message);
    throw error;
  }
};

export const fetchOrders = async (page = 1) => {
  try {
    const response = await axiosAuth.get(`/orders/?page=${page}`);
   const {results, next, previous, count} = response.data;

        return {
            orders: results,
            nextPage:next,
            prevPage:previous,
            totalCount:count
        };
  } catch (error) {
    console.error("Error fetching orders:", error.response?.data || error.message);
    throw error;
  }
};

export const fetchOrderById = async (orderId) => {
  try {
    const response = await axiosAuth.get(`/orders/${orderId}/`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching order ${orderId}:`, error.response?.data || error.message);
    throw error;
  }
};

export const updateOrderStatus = async (orderId, status) => {
  try {
    const response = await axiosAuth.patch(`/api/orders/${orderId}/`, { status });
    return response.data;
  } catch (error) {
    console.error(`Error updating status for order ${orderId}:`, error.response?.data || error.message);
    throw error;
  }
};
