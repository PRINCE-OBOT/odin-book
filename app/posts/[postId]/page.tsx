import { PostDetailContent } from "@/app/components/PostDetailContent";
import { auth } from "@/auth";

export default async function PostDetailPage() {
  const session = await auth()

  return <PostDetailContent user={session?.user} />;
}
