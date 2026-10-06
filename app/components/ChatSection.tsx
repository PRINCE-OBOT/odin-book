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
    <div className="pt-6 pl-4 max-h-fit grid grid-cols-[repeat(3,max-content)] items-center gap-x-2 flex-1">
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
    <div className="absolute bottom-1">
      <input type="text" placeholder="Message" />;
    </div>
  );
}

function ParticipantDetails({ data }) {
  const participant = getParticipant(data);

  return (
    <div className="flex-1 flex justify-center">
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

function MessageList({ data }) {
  return (
    <div className="flex-auto">
      {/* <div className="min-h-40 border-red-50 border-3"></div> */}
      {/* <div className="min-h-20 border-red-50 border-3"></div>
      <div className="min-h-100 border-red-50 border-3"></div> */}
    </div>
  );
}

function ChatBoard({ data }) {
  return (
    <div className="flex-1 flex flex-col">
      <ParticipantDetails data={data} />
      <MessageList data={data} />
      {/* <TypeMessageSection /> */}
    </div>
  );
}

export function ChatSection({ conversationId }) {
  const { data } = queryConversation({ conversationId });

  if (!data) return;

  return (
    <div className="flex-1 flex flex-col absolute inset-0 bg-black">
      <ChatHeader data={data} />
      <ChatBoard data={data} />
    </div>
  );
}
