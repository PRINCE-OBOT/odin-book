import { Suspense } from "react";
import { Interceptor } from "@/app/components/Interceptor";
import ComposePostPage from "@/app/compose/post/page";

export default function ComposePostIntercept({
  params
}: {
  params: { postId: string };
}) {
  return (
    <div
      data-interceptor="compose-post"
      className="fixed inset-0 bg-black max-w-mobile mx-auto px-2"
    >
      <ComposePostPage />
    </div>
  );
}
