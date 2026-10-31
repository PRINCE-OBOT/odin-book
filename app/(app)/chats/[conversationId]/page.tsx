import { ChatSection } from "@/app/components/ChatSection";
import { Suspense } from "react";

async function ChatSectionWrap({ params }) {
  const conversationId = (await params).conversationId;
  
  return <ChatSection conversationId={conversationId} />;
}

export default function ChatPage({ params }) {
  return (
    <Suspense>
      <ChatSectionWrap params={params} />
    </Suspense>
  );
}
