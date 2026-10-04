import { CommentDetailContent } from "@/app/components/CommentDetailsContent";
import { Suspense } from "react";

async function CommentContentWrap({ params }: { params: { commentId: string } }) {
  const { commentId } = await params;
  console.log(commentId)
  return <CommentDetailContent commentId={commentId}/>
}

export default function CommentDetailPage({
  params
}: {
  params: { commentId: string };
}) {
  return (
    <Suspense>
      <CommentContentWrap params={params} />
    </Suspense>
  );
}
