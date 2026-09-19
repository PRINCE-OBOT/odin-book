'use client'

import { usePathname } from "next/navigation";

export const LOGGED_IN_MSG = "You must be logged in";

export const postKeys = {
  all: ["posts"] as const,

  home: () => [...postKeys.all, "home"] as const,

  detail: (id: string) => [...postKeys.all, "detail", id] as const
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
}

export const local = new Local();

export const getCurrentPage = ({ homePage }: { homePage: string }) => {
  const pathname = usePathname();

  return (
    {
      "/": homePage,
      "/notifications": pathname.slice(1)
    }[pathname] || ""
  );
};
