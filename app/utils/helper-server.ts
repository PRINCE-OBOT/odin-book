'use server'

import { auth } from "@/auth";
import { AppError } from "../lib/error";

export async function customAuth(errorMsg: string): Promise<Session> {
  const session = await auth();
  if (!session?.user) {
    throw new AppError(`You must be logged in ${errorMsg}.`);
  }

  return session;
}
