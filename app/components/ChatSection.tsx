"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { queryConversation } from "../hooks-server";
import { ProfileImg } from "./Ui";
import Link from "next/link";

function getParticipant(data) {
  return data.conversation.participants[0].user[0];
}

function ChatHeader({ data }: { data: AuthorProps }) {
  const router = useRouter();

  const conversation = data.conversation;
  const participant = getParticipant(data);

  return (
    <div className="py-6 pl-4 max-h-fit grid grid-cols-[repeat(3,max-content)] items-center gap-x-2 flex-1">
      <div className="pr-4" onClick={() => router.back()}>
        <ArrowLeft />
      </div>
      <ProfileImg profileImgUrl={`${participant.profileImgUrl}`} />
      <div>{participant.name}</div>
    </div>
  );
}

function TypeMessageSection() {
  return (
    <div className="absolute bottom-4 right-0 left-0 flex justify-center">
      <input
        type="text"
        placeholder="Message"
        className="pl-4 border border-faint h-12 max-w-80 bg-black rounded-4xl flex-1"
      />
    </div>
  );
}

function ParticipantDetails({ data }) {
  const participant = getParticipant(data);

  return (
    <div className="flex-1 max-h-[50dvh] flex justify-center min-h-0">
      <div className="self-end flex flex-col items-center">
        {/* <div className="text-faint">
          Joined {`${participant.createdAt}`.slice(-5)}
        </div> */}
        <div className="text-faint">Joined 20 July 2026</div>
        <div className="text-faint mb-4">
          {participant._count.followers} Followers
        </div>
        <Link
          href={`/${participant.username}`}
          className="font-bold py-2 px-5 bg-gray-700 rounded-3xl"
        >
          View Profile
        </Link>
      </div>
    </div>
  );
}

function MessageCard({ message }) {
  const isUserMe = message.senderId === "user-id";

  const msgStyles = {
    true: "self-end bg-pri",
    false: "bg-white-trans self-start"
  };

  return (
    <div className="flex flex-col">
      <div className={`${msgStyles[`${isUserMe}`]} p-2 rounded-lg max-w-3xs`}>
        {message.content}
      </div>
    </div>
  );
}

function MessageList({ data }) {
  const messages = data.conversation.messages;

  return (
    <div className="relative flex-1 text-sm pt-30 px-2 pb-25 flex flex-col gap-y-3 overflow-y-auto overflow-x-hidden scrollbar-hide">
      <ParticipantDetails data={data} />

      {messages.map((message) => (
        <MessageCard message={message} key={message.id} />
      ))}
    </div>
  );
}

export function ChatSection({ conversationId }) {
  const { data } = queryConversation({ conversationId });

  if (!data) return;

  return (
    <div className="flex-1 flex flex-col absolute inset-0 bg-black">
      <ChatHeader data={data} />
      <MessageList data={data} />
      <TypeMessageSection />
    </div>
  );
}
