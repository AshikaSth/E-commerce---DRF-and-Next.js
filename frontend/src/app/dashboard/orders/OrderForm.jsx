"use client";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { OrderFormSchema } from "@/utils/zod";
import { Button } from "@/components/ui/button";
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
  FormMessage,
} from "@/components/ui/form";
import { useRouter } from "next/navigation";
import { axiosAuth } from "@/utils/axiosAuth";
import {useAuth} from "@/context/auth-context";

export default function OrderForm({ order, onSave, onCancel }) {
  const { user } = useAuth();
  const router = useRouter();
  const [userRole, setUserRole] = useState(null);

  const form = useForm({
    resolver: zodResolver(OrderFormSchema),
    defaultValues: {
      status: order?.status || "pending",
    },
  });

  useEffect(() => {
    async function fetchUserRole() {
      try {
        const res = await axiosAuth.get("/user-info/");
        setUserRole(res.data.role);
      } catch (err) {
        console.error("Failed to fetch user role:", err);
      }
    }
    fetchUserRole();
  }, []);

  const onSubmit = async (data) => {
    try {
      await axiosAuth.patch(`/orders/${order.id}/`, { status: data.status });
      onSave();
      router.push("/dashboard/orders");
    } catch (err) {
      console.error("Update error", err.response?.data || err);
      form.setError("root", {
        type: "manual",
        message: err.response?.data?.message || "Order update failed",
      });
    }
    
  };

  const statusOptions =
    userRole === "admin"
      ? ["pending", "cancelled", "shipped", "delivered"]
      : ["pending", "cancelled"];

  return (
    <Dialog open={true} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Order Status</DialogTitle>
          <DialogDescription>Change the status of the order below.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        {statusOptions.map((status) => (
                          <SelectItem key={status} value={status}>
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {form.formState.errors.root && (
              <p className="text-red-500 text-sm">{form.formState.errors.root.message}</p>
            )}

            <DialogFooter className="flex justify-end gap-2">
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
