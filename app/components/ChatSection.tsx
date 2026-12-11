"use client";

import { format } from "date-fns";
import { ArrowLeft, ArrowUp, Timer } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useContext, useEffect, useRef, useState } from "react";
import { useLongPress } from "use-long-press";
import { queryConversation } from "../hooks-server";
import { socket } from "../lib/socket-io-client";
import { useConversationMutation } from "../query-mutations/conversation-mutation";
import { useReceivedConversationMutation } from "../query-mutations/received-conversation-mutation";
import { AuthContext, queryKeys } from "../utils/helper";
import { AuthorProps, ConversationProps, MessageProps } from "../utils/type";
import { ProfileImg } from "./Ui";

type ConversationMutationProps = ReturnType<typeof useConversationMutation>;

function getParticipant(data: ConversationProps) {
  return data.conversation.participants[0].user;
}

function ChatHeader({ data }: { data: ConversationProps }) {
  const router = useRouter();

  const participant = getParticipant(data);

  return (
    <div className="pt-5 pl-4 max-h-fit grid grid-cols-[repeat(3,max-content)] items-center gap-x-2">
      <div className="pr-4" onClick={() => router.back()}>
        <ArrowLeft />
      </div>
      <Link href={`/${participant.username}`}>
        <ProfileImg profileImgUrl={`${participant.profileImgUrl}`} />
      </Link>

      <div>{participant.name}</div>
    </div>
  );
}

const initValue = {
  message: ""
};

function TypeMessageSection({
  user,
  data,
  setMessage,
  conversationMutation
}: {
  user: AuthorProps;
  data: ConversationProps;
  setMessage: (value: MessageProps) => void;
  conversationMutation: ConversationMutationProps;
}) {
  const [value, setValue] = useState(initValue);

  function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!value?.message?.trim()) return;

    const conversationId = data.conversationId;

    const message = {
      id: crypto.randomUUID(),
      content: value.message,
      notSent: true,
      createdAt: new Date(),
      senderId: user.id,
      conversationId
    };

    conversationMutation.mutate({ message });
    setValue((prev) => ({ ...prev, message: "" }));
    setMessage(message);
  }

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement, HTMLInputElement>
  ) {
    setValue((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="absolute max-w-80 m-auto bottom-4 right-0 left-0  border border-faint flex justify-center items-center gap-x-2 bg-white rounded-full px-1"
    >
      <input
        type="text"
        placeholder="Message"
        name="message"
        value={value.message}
        onChange={handleChange}
        className="pl-4 h-12 flex-1 focus:outline-none"
      />

      <button>
        <ArrowUp
          size={38}
          className="bg-pri rounded-full p-2 flex justify-center items-center "
        />
      </button>
    </form>
  );
}

function ParticipantDetails({ data }: { data: ConversationProps }) {
  const participant = getParticipant(data);

  return (
    <div className="flex-1 max-h-[50dvh] flex justify-center min-h-0">
      <div className="self-end flex flex-col items-center">
        <div className="text-faint">
          Joined {format(`${participant.createdAt}`, "d MMMM yyyy")}
        </div>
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

function MessageCard({
  message,
  data,
  user,
  conversationMutation
}: {
  message: MessageProps;
  data: ConversationProps;
  user: AuthorProps;
  conversationMutation: ConversationMutationProps;
}) {
  const router = useRouter();

  const isUserMe = message.senderId === user.id;

  const msgStyles = {
    true: "self-end bg-pri text-white",
    false: "bg-black self-start text-white"
  };

  const handleDisplayOptions = useLongPress(
    () => {
      router.push(`/chats/${data.conversationId}/options/${message.id}`);
    },
    {
      threshold: 200
    }
  );

  return (
    <AnimatePresence initial={conversationMutation.isPending}>
      <motion.div
        initial={{ scale: 0.5 }}
        animate={{ scale: 1 }}
        className="flex flex-col origin-bottom-right cursor-pointer"
      >
        <div className="self-center">
          {format(`${message.createdAt}`, "EEEE h:mm a")}
        </div>

        <div
          {...handleDisplayOptions()}
          className={`${msgStyles[`${isUserMe}`]} relative p-2 rounded-lg max-w-65 `}
        >
          {message.content}

          {isUserMe && (
            <div className="absolute -bottom-4 right-0 text-xs text-faint">
              {message?.notSent ? <Timer size={15} /> : "Sent"}
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

function MessageList({
  data,
  user,
  conversationMutation
}: {
  data: ConversationProps;
  user: AuthorProps;
  conversationMutation: ConversationMutationProps;
}) {
  const messageListRef = useRef<HTMLDivElement | null>(null);

  const messages = data.conversation.messages;

  useEffect(() => {
    if (!messageListRef.current) return;

    messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
  }, [messageListRef, messages.length]);

  return (
    <div
      ref={messageListRef}
      className="relative flex-1 text-sm pt-30 px-2 pb-20 flex flex-col gap-y-4 overflow-y-auto overflow-x-hidden scrollbar-hide"
    >
      <ParticipantDetails data={data} />

      <div className="flex-auto flex flex-col gap-y-4">
        {messages.map((message) => (
          <MessageCard
            message={message}
            data={data}
            key={message.id}
            user={user}
            conversationMutation={conversationMutation}
          />
        ))}
      </div>
    </div>
  );
}

export function ChatSection({ conversationId }: { conversationId: string }) {
  const userObj = useContext(AuthContext);

  if (!userObj) return;
  const user = userObj.user;

  const conversationMutation = useConversationMutation(conversationId);
  const receivedConversationMutation =
    useReceivedConversationMutation(conversationId);

  const { data } = queryConversation({ conversationId });

  const [message, setMessage] = useState({});

  useEffect(() => {
    if (conversationMutation.isSuccess) {
      socket.emit("conversation", {
        conversationId,
        message: {
          ...message,
          notSent: false
        }
      });
      conversationMutation.reset();
    }
  }, [conversationMutation.isSuccess]);

  useEffect(() => {
    if (!data) return;

    const conversationId = data?.conversationId;

    function onReceiveMessage(receivedMessage: MessageProps) {
      receivedConversationMutation.mutate({ message: receivedMessage });
    }

    socket.on(conversationId, onReceiveMessage);

    return () => {
      socket.off(conversationId, onReceiveMessage);
    };
  }, [data]);

  if (!data) return;

  queryKeys.currentConversation = ["conversation", conversationId];

  return (
    <div className="flex-1 flex flex-col relative max-lg:absolute max-lg:inset-0 bg-white">
      <ChatHeader data={data} />
      <MessageList
        data={data}
        user={user}
        conversationMutation={conversationMutation}
      />
      <TypeMessageSection
        data={data}
        conversationMutation={conversationMutation}
        setMessage={setMessage}
        user={user}
      />
    </div>
  );
}
