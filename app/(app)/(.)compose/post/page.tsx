import { Suspense } from "react";
import { Interceptor } from "@/app/components/Interceptor";
import ComposePostPage from "@/app/(app)/compose/post/page";

export default function ComposePostIntercept() {
  return (
    <div data-interceptor="compose-post" className="">
      <ComposePostPage />
    </div>
  );
}
