"use client";

import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { useRouter } from "next/navigation";

export default function LogoutForm({ onSuccess, onCancel }) {
  const form = useForm();

  const { logout } = useAuth();

  const router = useRouter();
  const onSubmit = async () => {
    try {
      await logout();
      console.log("Logged out successfully.");
      toast.success("Logged out successfully");

      router.push("/");

      onSuccess();
    } catch (err) {
      console.error("Logout error:", err);

      form.setError("root", {
        type: "manual",
        message:
          err.response?.data?.message ||
          "Log out failed. Please try again.",
      });
      toast.error(err.response?.data?.message || "Log out failed.");
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <p className="text-lg text-center">Are you sure you want to log out?</p>

        {form.formState.errors.root && (
          <FormItem> 
            <FormMessage className="text-red-500 text-sm">
              {form.formState.errors.root.message}
            </FormMessage>
          </FormItem>
        )}

        <div className="flex justify-between mt-6">
          <Button
            type="submit"
            className="bg-blue-500 hover:bg-blue-600"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting ? "Logging out..." : "Logout"}
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={form.formState.isSubmitting}
          >
            Cancel
          </Button>
        </div>
      </form>
    </Form>
  );
}
