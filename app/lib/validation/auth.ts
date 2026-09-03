import { z } from "zod";

export const signupSchema = z
  .object({
    email: z.email("Invalid email address"),
    password: z
      .string()
      .min(8, "at least 8 characters")
      .regex(/[A-Z]/, "an uppercase letter")
      .regex(/[0-9]/, "a number"),
    name: z.string().min(1, "Name is required"),
    username: z.string().min(1, "Username is required"),
    confirmPassword: z.string()
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"]
  });

export const profileSchema = z.object({
  name: z.string().min(1, "name is required"),
  bio: z.string().optional(),
  profileImgUrl: z.string().optional(),
  coverImgUrl: z.string().optional()
});

export type SignupInput = { id?: string } & z.infer<typeof signupSchema>;

export type profileInput = z.infer<typeof profileSchema>;
