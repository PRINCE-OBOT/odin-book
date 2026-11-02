"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/auth";

export type LoginState = { error?: string; success?: string };

export async function handleLogin(
  _prevState: LoginState| null,
  formData: FormData
): Promise<LoginState> {
  const email = formData.get("email");
  const password = formData.get("password");

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: "/"
    });
    return { success: "Login successful" };
  } catch (err) {
    if (err instanceof AuthError) {
      return {
        error: "Invalid email or password"
      };
    }
    throw err; // rethrow redirects and unexpected errors
  }
}
