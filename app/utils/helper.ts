"use client";

import { usePathname } from "next/navigation";

export const LOGGED_IN_MSG = "You must be logged in";

export const postKeys = {
  all: ["posts"] as const,

  forYou: () => [...postKeys.all, "forYou"] as const,

  following: () => [...postKeys.all, "following"] as const,

  myPosts: () => [...postKeys.all, "my-posts"] as const,

  detail: ({
    postId,
    previousPage
  }: {
    postId: string;
    previousPage: string;
  }) => [...postKeys.all, previousPage, "detail", postId] as const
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
