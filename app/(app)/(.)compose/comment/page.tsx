import { Interceptor } from "@/app/components/Interceptor";
import ComposeCommentPage from "@/app/(app)/compose/comment/page";

export default function ComposeCommentIntercept() {
  return (
    <Interceptor interceptorValue="compose-comment">
      <ComposeCommentPage />
    </Interceptor>
  );
}
