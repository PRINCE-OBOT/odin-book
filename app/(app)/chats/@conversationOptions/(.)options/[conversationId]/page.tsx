import ConversationOptionsPage from "@/app/(app)/chats/options/[conversationId]/page";

export default function ConversationOptionsPageModal({
  params
}: {
  params: { conversationId: string };
}) {
  return (
    <div className="absolute inset-0 w-dvw z-5">
      <ConversationOptionsPage params={params} />
    </div>
  );
}
