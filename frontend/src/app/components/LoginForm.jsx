"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoginFormSchema } from "@/utils/zod";
import { loginUser, getUser } from "@/utils/auth";
import { toast } from "sonner";
import { useAuth } from "@/context/auth-context"; 
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useRouter } from "next/navigation";
export default function LoginForm({ onSuccess, onCancel }) {
const { login } = useAuth();
  const router= useRouter()
  const form = useForm({
    resolver: zodResolver(LoginFormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data) => {
    try {
      const loginResponse = await loginUser(data.email, data.password);
      login(loginResponse.user);
      console.log("Logged in user:", login);
      toast.success("Logged in successfully"); 

      if (loginResponse.user.role === "admin") { 
        router.push("/dashboard");
      } else {
        onSuccess(); 
      }
    } catch (err) {
      console.error("Login error:", err); 
      form.setError("root", {
        type: "manual",
        message:
          err.response?.data?.message ||
          "Login failed. Please check your credentials.",
      });
      toast.error(err.response?.data?.message || "Login failed."); 
    }
  };


  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input type="email" placeholder="Enter your email" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <Input
                  type="password"
                  placeholder="Enter your password"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {form.formState.errors.root && (
          <p className="text-red-500 text-sm">
            {form.formState.errors.root.message}
          </p>
        )}
        <div className="flex justify-between">
          <Button type="submit" className="bg-blue-500 hover:bg-blue-600">
            Login
          </Button>
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </form>
    </Form>
  );
}
