import { ChatSection } from "@/app/components/ChatSection";
import { Suspense } from "react";

async function ChatSectionWrap({
  params
}: {
  params: Promise<{ conversationId: string }>;
}) {
  const conversationId = (await params).conversationId;

  return <ChatSection conversationId={conversationId} />;
}

export default function ChatPage({
  params
}: {
  params: Promise<{ conversationId: string }>;
}) {
  return (
    <Suspense>
      <ChatSectionWrap params={params} />
    </Suspense>
  );
}
