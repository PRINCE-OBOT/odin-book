import { Interceptor } from "@/app/components/Interceptor";
import CommentDetailPage from "@/app/posts/[postId]/comments/[commentId]/page";

export default function CommentDetailIntercept({
  params
}: {
  params: { commentId: string };
}) {
  return (
    <Interceptor interceptorValue="comment-details">
      <CommentDetailPage params={params} />
    </Interceptor>
  );
}
