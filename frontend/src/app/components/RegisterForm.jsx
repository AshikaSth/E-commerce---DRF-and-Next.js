"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { RegisterFormSchema } from "@/utils/zod";
import { registerUser } from "@/utils/auth";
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

export default function RegisterForm({ onSuccess, onSwitchToLogin, onCancel }) {

  const form = useForm({
    resolver: zodResolver(RegisterFormSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data) => {
    form.clearErrors();
    try {
      await registerUser(data.email, data.username, data.password);
      onSuccess();
    } catch (error) {
      console.error("Registration error:", error);

      if (error.response && error.response.data) {
        const backendErrors = error.response.data;
        let hasSpecificError = false;

      for (const fieldName in backendErrors) {
        if (backendErrors.hasOwnProperty(fieldName)) {
          const messages = backendErrors[fieldName];

          const errorMessage = Array.isArray(messages) ? messages.join(" ") : messages.toString();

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
        form.setError("root", {
          type: "manual",
          message: "Registration failed due to an unrecognized server error. Please try again.",
        });
      }

    } else {
     
      form.setError("root", {
        type: "manual",
        message: "Network error or unexpected server response. Please check your connection.",
      });
    }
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
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Username</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your username" {...field} />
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
                      <Input type="password" placeholder="Enter your password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="Confirm password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {form.formState.errors.root && (
                <p className="text-red-500 text-sm">{form.formState.errors.root.message}</p>
              )}
              <div className="flex justify-between">
                <Button type="submit" className="bg-blue-500 hover:bg-blue-600">
                  Register
                </Button>
                <Button type="button" variant="secondary" onClick={onCancel}>
                  Cancel
                </Button>
                </div>
                <p className="text-center text-sm mt-4">Already have an account?{" "} <button type="button" className="text-blue-500 hover:underline" onClick={onSwitchToLogin}>Login</button>
                  </p>
              
            </form>
          </Form>
          
  );
}