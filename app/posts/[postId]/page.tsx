import { PostDetailContent } from "@/app/components/PostDetailContent";
import { auth } from "@/auth";

export default async function PostDetailPage({
  params
}: {
  params: { postId: string };
}) {
  const { postId } = params;

  return <PostDetailContent postId={postId} />;
}
