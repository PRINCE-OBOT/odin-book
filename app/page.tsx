import { auth } from "@/auth";
import Image from "next/image";
import {
  GithubSignInButton,
  GithubSignOutButton
} from "./components/GithubButton";
import { prisma } from "./lib/prisma";

interface Session {
  user: { name: string };
}

export default async function Home() {
  const session = await auth();

  if (session)
    return (
      <div>
        {/* welcome {session.user.name} <GithubSignOutButton /> */}
      </div>
    );

  return (
    <div>
      <GithubSignInButton />
    </div>
  );
}
