import { PostDetailContent } from "@/app/components/PostDetailContent";

export default async function PostDetailPage({
  params
}: {
  params: { postId: string };
}) {
  const { postId } = await params;

  return <PostDetailContent postId={postId} />;
}
