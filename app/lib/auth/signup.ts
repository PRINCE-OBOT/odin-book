import bcrypt from "bcryptjs";
import { prisma } from "@/app/lib/prisma";
import type { SignupInput } from "@/app/lib/validation/auth";

export class SignupError extends Error {}

export async function createUser(input: Omit<SignupInput, "confirmPassword">) {
    const { email, username, firstName, lastName, password } = input

  const existing = await prisma.user.findUnique({
    where: { email }
  });
  if (existing) {
    throw new SignupError("An account with this email already exists");
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      email,
      username,
      passwordHash,
      firstName,
      lastName
    }
  });

  return user;
}
