import { auth } from "@/auth";
import { PostForm } from "../components/PostForm";

export default async function Home() {
// I will remove this home route
  // const session = await auth();

  // if (session && session.user) return <PostForm />;

  return (
    <div>
      <div>🎉</div>
    </div>
  );
}
