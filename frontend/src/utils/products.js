
import { axiosAuth,axiosPublic } from "@/utils/axiosAuth";

export async function fetchProducts(page = 1) {
    const res = await axiosPublic.get(`/products/?page=${page}`);
    return {
      products: res.data.results,
      nextPage: res.data.next,
      prevPage: res.data.previous,
    };
}

export async function deleteProduct(id) {
    await axiosAuth.delete(`/products/${id}/`);
}

export async function createProduct(productData) {
    const res = await axiosAuth.post("/products/", productData);
    return res.data;
}
export async function updateProduct(id, productData) {
    const res = await axiosAuth.put(`/products/${id}/`, productData);
    return res.data;
}
