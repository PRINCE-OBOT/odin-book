import { MessageOptionsContent } from "@/app/components/MessageOptionsContent";
import { Suspense } from "react";

async function MessageOptionsWrap({
  params
}: {
  params: Promise<{ messageId: string }>;
}) {
  const { messageId } = await params;

  return <MessageOptionsContent messageId={messageId} />;
}

export default function MessageOptionsPage({
  params
}: {
  params: Promise<{ messageId: string }>;
}) {
  return (
    <Suspense>
      <MessageOptionsWrap params={params} />;
    </Suspense>
  );
}
