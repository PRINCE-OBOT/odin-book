"use server";

import { auth } from "@/auth";
import { Session } from "next-auth";
import { AppError } from "../lib/error";
import { AuthorProps } from "./type";

declare module "next-auth" {
  interface Session {
    user: AuthorProps;
  }
}

export async function customAuth(errorMsg: string): Promise<Session> {
  const session = await auth();
  if (!session?.user?.id) {
    throw new AppError(`You must be logged in ${errorMsg}.`);
  }

  return session;
}
