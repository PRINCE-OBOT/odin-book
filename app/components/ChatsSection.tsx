"use client";

import Link from "next/link";
import { Pathname, ProfileImg } from "./Ui";
import { MessageCirclePlus } from "lucide-react";
import { queryChats } from "../hooks-server";
import { TimeAgoFormatter, trim } from "../utils/helper";
import { useRouter } from "next/navigation";
import React, { useRef } from "react";
import { useLongPress } from "use-long-press";
import TimeAgo from "react-timeago";
import { ConversationProps } from "../utils/type";

function ChatCard({
  chat,
  router
}: {
  chat: ConversationProps;
  router: ReturnType<typeof useRouter>;
}) {
  const chatCardRef = useRef<HTMLAnchorElement | null>(null);

  const bindHandleDisplayOptions = useLongPress(
    (e) => {
      e.preventDefault();

      const chatCardY = chatCardRef.current?.getBoundingClientRect();

      router.push(
        `/chats/options/${chat.conversationId}?chatCardY=${chatCardY?.bottom}`
      );
    },
    {
      threshold: 200
    }
  );
  const conversation = chat?.conversation;
  const [message] = conversation?.messages.slice(-1);
  const user = conversation?.participants[0].user;

  return (
    <Link
      ref={chatCardRef}
      {...bindHandleDisplayOptions()}
      href={`/chats/${chat.conversationId}`}
      className="flex gap-x-2 items-center cursor-pointer"
    >
      <div>
        <ProfileImg profileImgUrl={user.profileImgUrl!} />
      </div>
      <div className="flex-1">
        <div>{user.name}</div>
        <div className="text-faint text-nowrap overflow-x-hidden text-ellipsis">
          {trim(message?.content, 70)}
        </div>
      </div>
      <div className="text-faint">
        {" "}
        <TimeAgo date={message?.createdAt} formatter={TimeAgoFormatter} />
      </div>
    </Link>
  );
}

function ChatList({
  data,
  router
}: {
  data: ConversationProps[];
  router: ReturnType<typeof useRouter>;
}) {
  if (!data) return <div>Chat skeleton</div>;

  return (
    <div className="flex flex-col gap-y-4">
      {data.map((chat) => (
        <ChatCard key={chat.conversationId} chat={chat} router={router} />
      ))}
    </div>
  );
}

function SearchBar({ router }: { router: ReturnType<typeof useRouter> }) {
  function handleClick() {
    router.push("/coming-soon");
  }

  return (
    <input
      type="text"
      placeholder={`Search`}
      onClick={handleClick}
      className="h-13 bg-white-trans border-0 rounded-2xl pl-5 focus:outline-none"
    />
  );
}

function ChatHeader({ router }: { router: ReturnType<typeof useRouter> }) {
  function handleClick() {
    router.push("/coming-soon");
  }

  return (
    <div className="max-h-fit grid grid-cols-[1fr_max-content] items-center pl-10 gap-y-4">
      <Pathname name="Chats" />
      <MessageCirclePlus size={20} onClick={handleClick} />
    </div>
  );
}

export function ChatsSection({
  conversationOptions
}: {
  conversationOptions: React.ReactNode;
}) {
  const { data } = queryChats();
  const router = useRouter();

  if (!data) return;

  return (
    <div className="flex-1 pt-6.5 flex flex-col gap-y-4 relative">
      <ChatHeader router={router} />
      <SearchBar router={router} />
      <ChatList data={data} router={router} />
      {conversationOptions}
    </div>
  );
}
