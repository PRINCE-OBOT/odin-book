import { ConversationOptionsContent } from "@/app/components/ConversationOptionsContent";
import { Suspense } from "react";

async function ConversationOptionsWrap({
  params
}: {
  params: { conversationId: string };
}) {
  const { conversationId } = await params;

  return <ConversationOptionsContent conversationId={conversationId} />;
}

export default function ConversationOptionsPage({
  params
}: {
  params: { conversationId: string };
}) {
  return (
    <Suspense>
      <ConversationOptionsWrap params={params} />
    </Suspense>
  );
}
