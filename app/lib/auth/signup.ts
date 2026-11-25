import bcrypt from "bcryptjs";
import { prisma } from "@/app/lib/prisma";
import type { SignupInput } from "@/app/lib/validation/auth";

export class SignupError extends Error {}

export async function createUser({
  id,
  email,
  name,
  username,
  password
}: Omit<SignupInput, "confirmPassword">) {
  const existing = await prisma.user.findFirst({
    where: { OR: [{ username, email }] }
  });

  if (existing) {
    throw new SignupError("An account with this email already exists");
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      ...(id && { id }),
      email,
      name,
      username: `@${username}`,
      passwordHash,
      profileImgUrl: "/profile_placeholder.svg",
      coverImgUrl: "/cover_photo_placeholder.svg"
    }
  });

  return user;
}
