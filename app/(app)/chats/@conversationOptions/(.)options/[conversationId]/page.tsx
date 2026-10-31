import ConversationOptionsPage from "@/app/(app)/chats/options/[conversationId]/page";

export default function MessageOptionsPageModal({
  params
}: {
  params: { conversationId: string };
}) {
  return (
    <div className="absolute inset-0">
      <ConversationOptionsPage params={params} />
    </div>
  );
}
