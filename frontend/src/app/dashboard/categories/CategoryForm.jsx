// CategoryForm.jsx
"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CategoryFormSchema } from "@/utils/zod";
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
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useRouter } from "next/navigation";
// Ensure these imports are correct and available
import { createCategory, updateCategory } from "@/utils/categories"; // Corrected import for updateCategory

// If useAuth is not defined or used, you should remove this line
// import { useAuth } from "@/path/to/your/auth/context"; // Uncomment and adjust path if you have useAuth

export default function CategoryForm({ category, onSave, onCancel }) {
  // const { login } = useAuth(); // Uncomment if useAuth is defined and needed
  const router = useRouter();
  const isEditing = !!category;

  const form = useForm({
    resolver: zodResolver(CategoryFormSchema),
    defaultValues: {
      name: category?.name || "",
    },
  });

  const onSubmit = async (data) => {
    form.clearErrors(); // Clear all errors on all fields, including 'root'

    try {
      if (isEditing) {
        await updateCategory(category.id, data);
      } else {
        await createCategory(data);
      }
      onSave(); // Call onSave prop (e.g., to refresh list in parent)
      router.push("/dashboard/categories"); // Redirect on success
    } catch (error) { // Ensure 'error' is the parameter name here
      console.error("Category save error (full error object):", error); // <-- CRITICAL: Log full error

      if (error.response && error.response.data) {
        const backendErrors = error.response.data;
        console.log("Backend errors (error.response.data):", backendErrors); // <-- Log backend data
        let hasSpecificError = false; // Flag to track if any error was handled

        for (const fieldName in backendErrors) {
          if (backendErrors.hasOwnProperty(fieldName)) {
            const messages = backendErrors[fieldName];
            // Ensure messages is an array before joining, or convert to string
            const errorMessage = Array.isArray(messages) ? messages.join(" ") : messages.toString();

            console.log(`Processing field: "${fieldName}", Messages:`, messages); // <-- Log field & messages
            console.log(`form.getFieldState("${fieldName}"):`, form.getFieldState(fieldName)); // <-- Log getFieldState result

            if (fieldName === "non_field_errors" || fieldName === "__all__") {
              form.setError("root", {
                type: "manual",
                message: errorMessage,
              });
              hasSpecificError = true;
            } else if (form.getFieldState(fieldName)) { // Check if the field exists in the form's schema
              form.setError(fieldName, {
                type: "manual",
                message: errorMessage,
              });
              hasSpecificError = true;
            } else {
              // Fallback for unexpected field names from backend
              console.warn(`Backend error for unknown field "${fieldName}": ${errorMessage}`);
              // Assign to root if frontend form doesn't have this field
              form.setError("root", {
                  type: "manual",
                  message: `${fieldName}: ${errorMessage}`,
              });
              hasSpecificError = true;
            }
          }
        }

        if (!hasSpecificError) {
          console.log("No specific error handled from backendErrors, using generic message."); // <-- Log fallback
          form.setError("root", {
            type: "manual",
            message: "Category save failed due to an unrecognized server error. Please try again.",
          });
        }
      } else {
        console.log("No error.response.data found, using generic network error."); // <-- Log network fallback
        // Fallback for network errors, server 500s, or other unexpected errors
        form.setError("root", {
          type: "manual",
          message: "Network error or unexpected server response. Please check your connection.",
        });
      }
    }
  };

  return (
    <Dialog open={true} onOpenChange={onCancel}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Category" : "Add Category"}
          </DialogTitle>
          <DialogDescription>
            {isEditing ? "Update category details." : "Create a new category."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="grid grid-cols-4 items-center gap-4">
                  <FormLabel className="text-right">Name</FormLabel>
                  <FormControl className="col-span-3">
                    <Input placeholder="Enter category name" {...field} />
                  </FormControl>
                  <FormMessage /> {/* This will display Zod and backend errors for 'name' */}
                </FormItem>
              )}
            />
            {form.formState.errors.root && (
              <p className="text-red-500 text-sm">
                {form.formState.errors.root.message}
              </p>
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