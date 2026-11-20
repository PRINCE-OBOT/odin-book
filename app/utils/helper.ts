"use client";

import buildFormatter from "react-timeago/lib/formatters/buildFormatter";
import englishStrings from "react-timeago/lib/language-strings/en";

import { usePathname } from "next/navigation";
import { createContext } from "react";
import { AuthorProps } from "./type";

export const LOGGED_IN_MSG = "You must be logged in";

export type PostsQueryProps =
  | "forYou"
  | "following"
  | "my-posts"
  | "posts-liked-by-me"
  | "posts-reposted-by-me"
  | "posts-replied-by-me";
export type RecentPostsQueryProps = "forYou" | "following" | "my-posts";

function CurrentConversation() {
  let conversationId = "";

  const set = (id: string): void => {
    conversationId = id;
  };

  const get = (): string[] => ["chats", conversationId];

  return { set, get };
}

const currentConversation = CurrentConversation();

export const queryKeys = {
  forYou: ["forYou"] as "forYou"[],
  following: ["following"] as "following"[],
  myPosts: ["my-posts"] as "my-posts"[],
  bookmarks: ["bookmarks"] as "bookmarks"[],

  postsLikedByMe: ["posts-liked-by-me"] as "posts-liked-by-me"[],
  repostedByMe: ["posts-reposted-by-me"] as "posts-reposted-by-me"[],
  repliedByMe: ["posts-replied-by-me"] as "posts-replied-by-me"[],

  postDetails: (postId: string) => [postId],
  comments: (postId: string) => ["comments", postId],
  comment: (commentId: string) => ["comment", commentId],
  commentDetails: (commentId: string) => [commentId],
  currentConversation,
  conversation: (conversationId: string) => ["chats", conversationId],
  message: (messageId: string) => ["conversation", messageId],

  profile: (username: string) => [username],
  currentProfile: [] as string[],

  notifications: ["notifications"],
  unseenNotificationCount: [
    "unseenNotificationCount"
  ] as "unseenNotificationCount"[],
  chats: ["chats"],

  previousPosts: [] as PostsQueryProps[],
  currentPosts: [] as PostsQueryProps[],
  currentPost: [] as string[],
  currentComment: [] as string[],
  currentComments: [] as string[]
};

export const odinBook = {
  scrollHistory: "odin-book:scroll-history"
};

class Local {
  get(key: string) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  }

  set(key: string, value: unknown) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  remove(key: string) {
    localStorage.removeItem(key);
  }
}

export const local = new Local();

export const getCurrentPage = ({ homePage }: { homePage?: string }) => {
  const pathname = usePathname();

  return {
    "/": homePage,
    "/notifications": pathname.slice(1)
  }[pathname];
};

export function trim(text: string, MAX_TEXT_LEN: number) {
  let trimText = text?.slice(0, MAX_TEXT_LEN);

  if (text?.length > MAX_TEXT_LEN) trimText += "...";
  return trimText;
}

export const AuthContext = createContext<AuthorProps | null>(null);



export const TimeAgoFormatter = buildFormatter({
  ...englishStrings,
  suffixAgo: "",
  suffixFromNow: ""
});

