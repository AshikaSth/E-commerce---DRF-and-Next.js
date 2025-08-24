"use client";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ProductFormSchema } from "@/utils/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { createProduct, updateProduct } from "@/utils/products"; 
import { fetchCategories } from "@/utils/categories"; 

export default function ProductForm({ product, onSave, onCancel }) {
  const isEditing = !!product;
  const [categories, setCategories] = useState([]);

  const form = useForm({
    resolver: zodResolver(ProductFormSchema),
    defaultValues: {
      name: product?.name || "",
      category: product?.category || "",
      status: product?.status || "active",
      price: product?.price ? String(product.price) : "", 
      url: product?.url || "",
      stock_quantity: product?.stock_quantity ?? 0,   
    },
  });

  useEffect(() => {
    async function loadCategories() {
      try {
        const { categories } = await fetchCategories();
        setCategories(categories);
      } catch (error) {
        console.error("Category load error:", err);
        fform.setError("root", { // Set error on root if categories fail to load
          type: "manual",
          message: "Failed to load categories for selection.",
        });
      }
    }
    loadCategories();
  }, [form]);

  const onSubmit = async (formData) => {
    form.clearErrors(); 

    const submissionData = {
      ...formData,
      price: parseFloat(formData.price),
      stock_quantity: parseInt(formData.stock_quantity, 10),
    };
    try {
      if (isEditing) {
        await updateProduct(product.id, submissionData);
      } else {
        await createProduct(submissionData);
      }
      onSave();
    } catch (error) {
       console.error("Product save error (full error object):", error); 

      if (error.response && error.response.data) {
        const backendErrors = error.response.data;
        console.log("Backend errors (error.response.data):", backendErrors); 
        let hasSpecificError = false; 

        for (const fieldName in backendErrors) {
          if (backendErrors.hasOwnProperty(fieldName)) {
            const messages = backendErrors[fieldName];
            const errorMessage = Array.isArray(messages) ? messages.join(" ") : messages.toString();

            console.log(`Processing field: "${fieldName}", Messages:`, messages); 
            console.log(`form.getFieldState("${fieldName}"):`, form.getFieldState(fieldName));

            if (fieldName === "non_field_errors" || fieldName === "__all__") {
              form.setError("root", {
                type: "manual",
                message: errorMessage,
              });
              hasSpecificError = true;
            } else if (form.getFieldState(fieldName)) { 
              form.setError(fieldName, {
                type: "manual",
                message: errorMessage,
              });
              hasSpecificError = true;
            } else {
              console.warn(`Backend error for unknown field "${fieldName}": ${errorMessage}`);
              form.setError("root", {
                  type: "manual",
                  message: `${fieldName}: ${errorMessage}`,
              });
              hasSpecificError = true;
            }
          }
        }

        if (!hasSpecificError) {
          console.log("No specific error handled from backendErrors, using generic message.");
          form.setError("root", {
            type: "manual",
            message: "Product save failed due to an unrecognized server error. Please try again.",
          });
        }
      } else {
        console.log("No error.response.data found, using generic network error.");
        form.setError("root", {
          type: "manual",
          message: "Network error or unexpected server response. Please check your connection.",
        });
      }
    }
  };
 
 return (
    <Dialog open={true} onOpenChange={onCancel}>
      <DialogContent className="sm:max-w-[425px]"> {/* Added max-width for better display */}
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Product" : "Add Product"}
          </DialogTitle>
          <DialogDescription>
            {isEditing ? "Update product details." : "Create a new product."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 py-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Product name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="price"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Price</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="e.g., 99.99"
                      {...field}
                      // onChange is handled by Zod preprocess now, no need for manual Number() conversion here
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="stock_quantity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Stock Quantity</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min="0"
                      placeholder="e.g., 100"
                      {...field}
                      // onChange is handled by Zod preprocess now
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="category" // Changed from category_id to category
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={String(cat.id)}> {/* Ensure value is string */}
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Image URL</FormLabel>
                  <FormControl>
                    <Input placeholder="https://example.com/image.jpg" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {form.formState.errors.root && (
              <p className="text-red-500 text-sm">{form.formState.errors.root.message}</p>
            )}
            <DialogFooter>
              <Button type="button" variant="secondary" onClick={onCancel}>
                Cancel
              </Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}