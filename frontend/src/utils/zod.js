import { z } from "zod";

export const LoginFormSchema = z.object({
  email: z
    .string()
    .email({ message: "Please enter a valid email address" })
    .min(1, { message: "Email is required" }),
  password: z
    .string()
    .min(6, { message: "Password must be at least 6 characters long" })
    .min(1, { message: "Password is required" }),
});

export const RegisterFormSchema = z.object({
  username: z
    .string()
    .min(3, { message: "Username must be at least 3 characters long" })
    .max(20, { message: "Username cannot exceed 20 characters" })
    .min(1, { message: "Username is required" }),
  email: z
    .string()
    .email({ message: "Please enter a valid email address" })
    .min(1, { message: "Email is required" }),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters long" }) // Increased minimum length for better security
      .regex(/[A-Z]/, {
        message: "Password must contain at least one uppercase letter",
      })
      .regex(/[a-z]/, {
        message: "Password must contain at least one lowercase letter",
      })
      .regex(/[0-9]/, { message: "Password must contain at least one number" })
      .regex(/[^A-Za-z0-9]/, {
        message: "Password must contain at least one special character",
      })
      .min(1, { message: "Password is required" }), // Added .min(1) for "is required"
    confirmPassword: z
      .string()
      .min(1, { message: "Confirm Password is required" }), // Ensure confirm password is not empty
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"], // This ensures the error message is tied to the confirmPassword field
  });

export const OrderFormSchema = z.object({
  status: z.enum(["pending", "cancelled", "shipped", "delivered"], {
    message: "Please select a valid status",
  }),
});

export const ProductFormSchema = z.object({
  name: z
    .string()
    .min(1, { message: "Product name is required" })
    .max(100, { message: "Product name cannot exceed 100 characters" }),
  category: z.string().min(1, { message: "Category is required." }),
  url: z.string().url({ message: "Invalid URL." })
    .min(1, { message: "Image URL is required." }),
  status: z.enum(["active", "inactive"], {
    message: "Please select a valid status",
  }),
  price: z.preprocess(
    (val) => Number(val),
    z.number().positive({ message: "Price must be a positive number." })
  ),
    stock_quantity: z.preprocess(
    (val) => Number(val),
    z.number().int().min(0, { message: "Stock quantity cannot be negative." })
  ),
});



export const CategoryFormSchema = z.object({
  name: z
    .string()
    .min(1, { message: "Category name is required" })
    .max(50, { message: "Category name cannot exceed 50 characters" }),
});