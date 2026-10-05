"use client";

import Link from "next/link";
import { authorObj } from "../page";
import { ProfileImg } from "./Ui";

const chats = [
  {
    userId: "user-id",
    conversationId: "cmuuagmk40000bqvnjga5uw0r",
    conversation: {
      id: "cmuuaj7ey0000rjvn6amm79i7",
      createdAt: new Date("2026-10-04T20:45:57.706Z"),
      participants: [
        {
          userId: "user-id-three",
          conversationId: "cmuuasdfn0001imvnwb9wf6rh",
          user: [authorObj]
        }
      ],
      messages: [
        {
          id: "cmuuaumyy0002s4vng96jebyf",
          content: "foo",
          createdAt: new Date("2026-10-04T20:54:51.082Z"),
          senderId: "user-id",
          conversationId: "cmuuaumyc0000s4vn6qqw6s3h"
        }
      ]
    }
  },
  {
    userId: "user-id",
    conversationId: "cmuuagmkh0001bqvn98unh13u",
    conversation: {
      id: "cmuuaj7ey0000rjvn6amm79i7",
      createdAt: new Date("2026-10-04T20:45:57.706Z"),
      participants: [
        {
          userId: "user-id-two",
          conversationId: "cmuuasdfe0000imvn1lyiirnz",
          user: [authorObj]
        }
      ],
      messages: [
        {
          id: "cmuuaumyy0002s4vng96jebyf",
          content: "foo",
          createdAt: new Date("2026-10-04T20:54:51.082Z"),
          senderId: "user-id",
          conversationId: "cmuuaumyc0000s4vn6qqw6s3h"
        }
      ]
    }
  }
];

function ChatCard({ chat }) {
  const conversation = chat.conversation;
  const [message] = conversation.messages;
  const [user] = conversation.participants[0].user;

  return (
    <Link href={`/chats/4`} className="flex gap-x-2">
      <div>
        <ProfileImg profileImgUrl={user.profileImgUrl} />
      </div>
      <div className="flex-1">
        <div>{user.name}</div>
        <div className="text-faint">{message.content}</div>
      </div>
      <div className="text-faint">{`${message.createdAt}`.slice(-2)}</div>
    </Link>
  );
}

function ChatList() {
  return (
    <div className="flex flex-col gap-y-4">
      {chats.map((chat) => (
        <ChatCard key={chat.conversationId} chat={chat} />
      ))}
    </div>
  );
}

function SearchBar() {
  return (
    <input
      type="text"
      placeholder={`Search`}
      className="h-13 bg-white-trans border-0 rounded-2xl pl-5 focus:outline-none"
    />
  );
}

export function ChatsSection() {
  return (
    <div className="pt-5 mt-14 flex flex-col gap-y-4">
      <SearchBar />
      <ChatList />
    </div>
  );
}

/* 
when page load in /chats you see chats and message placeholder

*/
