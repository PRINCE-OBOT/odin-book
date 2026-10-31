import { Interceptor } from "@/app/components/Interceptor";
import ComposeCommentPage from "@/app/(app)/compose/comment/page";

export default function ComposeCommentIntercept({
  params
}: {
  params: { postId: string };
}) {
  return (
    <Interceptor interceptorValue="compose-comment">
      <ComposeCommentPage params={params} />
    </Interceptor>
  );
}
