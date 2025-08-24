"use client";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { useState, useEffect } from "react";
import ProductForm from "./ProductForm";
import {
  fetchProducts,
  deleteProduct as apiDeleteProduct,
  createProduct,
  updateProduct,
} from "@/utils/products";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrev, setHasPrev] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [deleteProduct, setDeleteProduct] = useState(null);
  const [deleteError, setDeleteError] = useState(null)
useEffect(() => {
  async function load() {
    try {
      const { products, nextPage, prevPage } = await fetchProducts(page);
      setProducts(products);
      setHasNext(!!nextPage);
      setHasPrev(!!prevPage);
    } catch (err) {
      console.error("Product load error:", err);
    }
  }
  load();
}, [page]);

const handleSave = async () => {
  try {
    const { products, nextPage, prevPage } = await fetchProducts(page);
    setProducts(products);
    setHasNext(!!nextPage);
    setHasPrev(!!prevPage);
    setShowForm(false);
    setEditProduct(null);
  } catch (err) {
    console.error("Refresh products failed:", err);
  }
};
const handleDelete = async () => {
  try {
    await apiDeleteProduct(deleteProduct.id);
   
    const { products, nextPage, prevPage } = await fetchProducts(page);
    setProducts(products);
    setHasNext(!!nextPage);
    setHasPrev(!!prevPage);
    setDeleteProduct(null);
  } catch (error) { // Catch the Axios error here
      console.error("Product delete error:", error);
      if (error.response && error.response.data && error.response.data.detail) {
        setDeleteError(error.response.data.detail);
      } else {
        setDeleteError("Failed to delete product. An unexpected error occurred.");
      }
    }
  };
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
      <h1 className="text-4xl font-bold">Welcome to Products Management</h1>

      <Button className="bg-gray-800 p-1 rounded-sm">
        <Link href="#" onClick={() => setShowForm(true)}>
          + Add Product
        </Link>
      </Button>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[100px]">Name</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Stock</TableHead>
            <TableHead className="text-right">Price</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.map((product) => (
            <TableRow key={product.id}>
              <TableCell className="font-medium">{product.name}</TableCell>
              <TableCell>{product.category_name}</TableCell>
              <TableCell>{product.status}</TableCell>
              <TableCell>
                {product.stock_quantity > 0 ? (
                  <span className="font-medium">{product.stock_quantity} in stock</span>
                ) : (
                  <span className="text-red-500 font-semibold">Out of Stock</span>
                )}
              </TableCell>
              <TableCell className="text-right">{product.price}</TableCell>
              <TableCell className="text-right">
                <Button onClick={() => {
                  setEditProduct(product);
                  setShowForm(true);
                }}>
                  Edit
                </Button>
                <Button
                  className="bg-red-500"
                  onClick={() => setDeleteProduct(product)}
                >
                  Delete
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

        {(products.length >=10 || hasNext || hasPrev) &&(
        <div className="mt-4 flex gap-2">
              <Button
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={!hasPrev}
              >
                Prev
              </Button>
              <Button
                onClick={() => setPage((p) => p + 1)}
                disabled={!hasNext}
              >
                Next
              </Button>
            </div>
      )}

      <Button className="bg-gray-800 p-1 rounded-sm">
        <Link href="/dashboard">Go Back to Dashboard</Link>
      </Button>

      {showForm && (
        <ProductForm
          product={editProduct}
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditProduct(null);
          }}
        />
      )}

      {deleteProduct && (
        <Dialog open={!!deleteProduct} onOpenChange={() => setDeleteProduct(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirm Delete</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete {deleteProduct.name}? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="secondary" onClick={() => setDeleteProduct(null)}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={handleDelete}>
                Delete
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </main>
  );
}