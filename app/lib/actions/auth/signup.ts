"use server";

import { signIn, signOut } from "@/auth";
import { signupSchema } from "@/app/lib/validation/auth";
import { createUser, SignupError } from "@/app/lib/auth/signup";

export type SignupState = { error: string } | null;

export async function handleSignup(
  _prevState: SignupState,
  formData: FormData
): Promise<SignupState> {
  const parsed = signupSchema.safeParse({
    email: formData.get("email"),
    name: formData.get("name"),
    username: formData.get("username"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword")
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  try {
    await createUser(parsed.data);
  } catch (err) {
    if (err instanceof SignupError) {
      return { error: err.message };
    }
    throw err;
  }

  await signIn("credentials", {
    email: parsed.data.email,
    password: parsed.data.password,
    redirectTo: "/"
  });
  return null;
}

export const googleSignIn = async () => {
  await signIn("google", { redirectTo: "/" });
};

export const githubSignIn = async () => {
  await signIn("github", { redirectTo: "/" });
};

export const logoutUser = async () => {
  await signOut({ redirectTo: "/auth/login" });
};
