"use client";

import { usePathname } from "next/navigation";

export const LOGGED_IN_MSG = "You must be logged in";

export type RecentPostsProps = "forYou" | "following" | "my-posts";

export const queryKeys = {
  forYou: ["forYou"] as "forYou"[],
  following: ["following"] as "following"[],
  myPosts: ["my-posts"],
  postDetails: (postId: string) => [postId],

  profile: (username: string) => [username],

  notifications: ["notifications"],

  recentPosts: [] as RecentPostsProps[],
  recentPost: [] as string[]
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
