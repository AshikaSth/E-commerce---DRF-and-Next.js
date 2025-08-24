import { axiosAuth, axiosPublic } from "./axiosAuth";


export async function fetchCategories(page = 1) {
  const response = await axiosPublic.get(`/categories/?page=${page}`);
  
  return {
    categories: response.data.results,
    nextPage: response.data.next,
    prevPage: response.data.previous,
  };
}


export async function createCategory(data) {
  const response = await axiosAuth.post("/categories/", data);
  return response.data;
}

export async function updateCategory(id, data) {
  const response = await axiosAuth.put(`/categories/${id}/`, data);
  return response.data;
}


export async function deleteCategory(id) {
  await axiosAuth.delete(`/categories/${id}/`);
}
