import { PostDetailContent } from "@/app/components/PostDetailContent";
import { Suspense } from "react";

async function PostDetailContentWrap({
  params
}: {
  params: { postId: string };
}) {
  const { postId } = await params;
  return <PostDetailContent postId={postId} />;
}

export default async function PostDetailPage({
  params
}: {
  params: { postId: string };
}) {
  return (
    <Suspense>
      <PostDetailContentWrap params={params} />;
    </Suspense>
  );
}
