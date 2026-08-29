import { z } from "zod";

export const signupSchema = z
  .object({
    email: z.email("Invalid email address"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must contain an uppercase letter")
      .regex(/[0-9]/, "Password must contain a number"),
    name: z.string().min(1, "First name is required"),
    username: z.string().min(1, "Username is required"),
    confirmPassword: z.string()
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"]
  });

export const loginSchema = z.object({
  email: z.email("Invalid email address"),
  password: z.string().min(1, "Password is required")
});

export const profileSchema = z.object({
  name: z.string().min(1, "name is required"),
  bio: z.string().optional(),
  profileImgUrl: z.string().optional(),
  coverImgUrl: z.string().optional()
});
 
export type SignupInput = { id?: string } & z.infer<typeof signupSchema>;

export type LoginInput = z.infer<typeof loginSchema>;

export type profileInput = z.infer<typeof profileSchema>;
