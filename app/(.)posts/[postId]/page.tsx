import { Suspense } from "react";
import PostDetailPage from "../../posts/[postId]/page";
import { Interceptor } from "@/app/components/Interceptor";

export default function PostDetailIntercept({
  params
}: {
  params: { postId: string };
}) {
  return (
    <Interceptor interceptorValue="post-details">
      <PostDetailPage params={params} />
    </Interceptor>
  );
}
