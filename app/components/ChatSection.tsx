"use client";

import { ArrowBigUp, ArrowLeft, ArrowUp, Timer } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { queryConversation } from "../hooks-server";
import { ProfileImg } from "./Ui";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { socket } from "../lib/socket-io-client";
import { useConversationMutation } from "../query-mutations/conversation-mutation";
import { useReceivedConversationMutation } from "../query-mutations/received-conversation-mutation";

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

const initValue = {
  message: ""
};

function TypeMessageSection({ data, setMessage, conversationMutation }) {
  const [value, setValue] = useState(initValue);

  function handleSubmit(e) {
    e.preventDefault();

    const conversationId = data.conversationId;

    const message = {
      id: crypto.randomUUID(),
      content: value.message,
      notSent: true,
      conversationId
    };

    conversationMutation.mutate({ message });
    setValue((prev) => ({ ...prev, message: "" }));
    setMessage(message);
  }

  function handleChange(e) {
    setValue((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="absolute max-w-80 m-auto bottom-4 right-0 left-0  border border-faint flex justify-center items-center gap-x-2 bg-black rounded-full px-1"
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

function MessageCard({ message, data }) {
  const router = useRouter();

  const isUserMe = !message.senderId ? true : message.senderId === "user-id";

  const msgStyles = {
    true: "self-end bg-pri",
    false: "bg-gray-800 self-start"
  };

  function handleDisplayOptions() {
    router.push(`/chats/${data.conversationId}/options/${message.id}`);
  }

  return (
    <div className="flex flex-col">
      <div className="self-center">{`${message.createdAt}`}</div>
      <div
        onClick={handleDisplayOptions}
        className={`${msgStyles[`${isUserMe}`]} relative p-2 rounded-lg max-w-3xs`}
      >
        {message.content}
        <div className="absolute -bottom-4 right-0 text-xs text-faint">
          {message.notSent ? <Timer size={15} /> : "Sent"}
        </div>
      </div>
    </div>
  );
}

/* 
click on card
open a modal
passing the id through the href
get the card content from the hook message and display
when you delete it occur base on the message acted upon
*/

function MessageList({ data }) {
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

      {messages.map((message) => (
        <MessageCard message={message} data={data} key={message.id} />
      ))}
    </div>
  );
}

export function ChatSection({ conversationId }) {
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

    const conversationId = data.conversationId;

    function onReceiveMessage(receivedMessage) {
      receivedConversationMutation.mutate({ message: receivedMessage });
    }

    socket.on(conversationId, onReceiveMessage);

    return () => {
      socket.off(conversationId, onReceiveMessage);
    };
  }, [data]);

  if (!data) return;

  return (
    <div className="flex-1 flex flex-col relative max-lg:absolute inset-0 bg-black">
      <ChatHeader data={data} />
      <MessageList data={data} />
      <TypeMessageSection
        data={data}
        conversationMutation={conversationMutation}
        setMessage={setMessage}
      />
    </div>
  );
}
