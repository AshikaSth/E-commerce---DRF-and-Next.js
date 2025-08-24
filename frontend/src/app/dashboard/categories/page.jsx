// categories/page.jsx

"use client";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"; // Removed TableCaption as it's not used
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
import CategoryForm from "./CategoryForm";
import { fetchCategories, deleteCategory } from "@/utils/categories"; 

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrev, setHasPrev] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editCategory, setEditCategory] = useState(null);
  const [categoryToDelete, setCategoryToDelete] = useState(null); 
  const [deleteError, setDeleteError] = useState(null);

  useEffect(() => {
    async function loadCategories() { 
      try {
        const { categories: fetchedCategories, nextPage, prevPage } = await fetchCategories(page);
        setCategories(fetchedCategories); 
        setHasNext(!!nextPage);
        setHasPrev(!!prevPage);
      } catch (err) {
        console.error("Category load error:", err);
      }
    }
    loadCategories();
  }, [page]);

    const handleDelete = async () => {
    setDeleteError(null); 
    try {
      if (categoryToDelete) {
        await deleteCategory(categoryToDelete.id); 
        setCategories(categories.filter((c) => c.id !== categoryToDelete.id));
        setCategoryToDelete(null); 
      }
    } catch (error) { 
      console.error("Category delete error:", error);
      if (error.response && error.response.data && error.response.data.detail) {
       
        setDeleteError(error.response.data.detail);
      } else {
        
        setDeleteError("Failed to delete category. An unexpected error occurred.");
      }
    }
  };

  const handleSave = async () => {
    setShowForm(false);
    setEditCategory(null);
    const { categories: updatedCategories } = await fetchCategories(page);
    setCategories(updatedCategories); 
  };
 
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
      <h1 className="text-4xl font-bold">Welcome to Categories Management</h1>

      <Button className="bg-gray-800 p-1 rounded-sm">
        <Link href="#" onClick={() => setShowForm(true)}>
          + Add Category
        </Link>
      </Button>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[100px]">Name</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {categories.map((category) => (
            <TableRow key={category.id}>
              <TableCell className="font-medium">{category.name}</TableCell>
              <TableCell className="text-right">
                <Button onClick={() => {
                  setEditCategory(category);
                  setShowForm(true);
                }}>
                  Edit
                </Button>
                <Button
                  className="bg-red-500"
                  onClick={() => setCategoryToDelete(category)} // Use renamed state variable
                >
                  Delete
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {(categories.length >= 10 || hasNext || hasPrev) && ( // Adjusted condition slightly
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
        <CategoryForm
          category={editCategory}
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditCategory(null);
          }}
        />
      )}

      {categoryToDelete && ( 
        <Dialog open={!!categoryToDelete} onOpenChange={() => setCategoryToDelete(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirm Delete</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete {categoryToDelete.name}? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
             {deleteError && (
                <p className="text-red-500 text-sm mt-2">{deleteError}</p>
            )}
            <DialogFooter>
              <Button variant="secondary" onClick={() => setCategoryToDelete(null)}>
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