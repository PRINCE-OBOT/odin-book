"use client";

import { Bookmark, Moon, User } from "lucide-react";
import { queryProfile } from "../hooks-server";
import { Follow, ProfileImg } from "./Ui";
import Link from "next/link";
import { useSidebar } from "./useHomeSidebar";
import { useCallback, useEffect, useRef, useState } from "react";

function SidebarHeaderContent({ data }) {
  return (
    <div className="flex flex-col gap-y-4 pt-7 text-sm border-b-2 border-faint-lg pb-4">
      <ProfileImg profileImgUrl={`${data.profileImgUrl}`} />

      <div className="flex flex-col">
        <h1 className="text-2xl">{data.name}</h1>
        <p className="text-faint">{data.username}</p>
        <div className="flex gap-x-3">
          <Follow count={data._count.followings} text="Following" />
          <Follow count={data._count.followers} text="Followers" />
        </div>
      </div>
    </div>
  );
}

const SidebarLists = [
  {
    id: "profile",
    Icon: User,
    text: "Profile",
    route: ""
  },
  {
    id: "bookmark",
    Icon: Bookmark,
    text: "Bookmark",
    route: "/bookmark"
  }
];

function List({ list, username }) {
  const { closeSidebar } = useSidebar();

  const { id, route, text, Icon } = list;

  return (
    <Link
      onClick={closeSidebar}
      href={id === "profile" ? username : route}
      className="grid grid-cols-[20px_1fr] gap-x-4"
    >
      <div>{<Icon />}</div>
      <div>{text}</div>
    </Link>
  );
}

export function HomeSidebarContent({ username }: { username: string }) {
  const { data } = queryProfile(username, { notificationId: "", postId: "" });

  const [isOpen, setIsOpen] = useState(false);
  const isOpenRef = useRef(false);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  const openSidebar = useCallback(() => {
    if (isOpenRef.current) return;
    setIsOpen(true);
    window.history.pushState({ themeSetup: true }, "", window.location.href);
  }, []);

  const closeSidebar = useCallback(() => {
    setIsOpen(false);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      if (isOpenRef.current) closeSidebar();
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [closeSidebar]);

  const handleClose = () => {
    if (isOpenRef.current) {
      window.history.back();
    }
  };

  if (!data) return <div>Loading profile skeleton</div>;

  return (
    <>
      <div className="grid grid-rows-[max-content_max-content_1fr] pl-2 min-h-dvh">
        <SidebarHeaderContent data={data} />

        <div className="flex flex-col gap-y-6 text-xl py-8">
          {SidebarLists.map((list) => (
            <List key={list.id} list={list} username={username}></List>
          ))}
        </div>

        <div className="flex items-end pb-5">
          <button onClick={openSidebar}>
            <Moon />
          </button>
        </div>
      </div>

      {isOpen && (
        <div
          className={`
            fixed inset-0 z-40 bg-black/50 transition-opacity duration-200
          `}
          onClick={handleClose}
        ></div>
      )}
    </>
  );
}
