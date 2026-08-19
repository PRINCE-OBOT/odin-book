import { auth } from "@/auth";
import { GithubSignOutButton } from "../components/GithubButton";

export default async function Home() {
  const session = await auth();

  if (session && session.user) return <div>welcome {session.user.name} <GithubSignOutButton/></div>;

  return (
    <div>
      <div>🎉</div>
    </div>
  );
}
