import { Suspense } from "react";
import PostDetailPage from "../../posts/[postId]/page";

export default function PostDetailIntercept({
  params
}: {
  params: { postId: string };
}) {
  return (
    <div
      data-modal="post-detail"
      className="fixed inset-0 bg-black overflow-y-auto"
    >
      <PostDetailPage params={params} />
    </div>
  );
}
