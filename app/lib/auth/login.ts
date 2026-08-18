import bcrypt from "bcryptjs";
import { prisma } from "@/app/lib/prisma";

export async function authorizeCredentials(email: unknown, password: unknown) {
  if (typeof email !== "string" || typeof password !== "string") return null;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.passwordHash) return null;

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) return null;

  return user;
}
