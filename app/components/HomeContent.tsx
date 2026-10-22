"use client";

import { AnimatePresence, motion } from "motion/react";
import { queryFollowingPosts, queryForYouPosts } from "../hooks-server";

import { PostsCarousel } from "./PostsCarousel";
import { HomeEmblaContext, pathnames } from "./RootContent";
import { Suspense, useContext } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

function ComposePostButton() {
  const pathname = usePathname();
  const show = pathnames
    .filter((pathname) => pathname !== "/chats")
    .includes(pathname);

  return (
    <>
      {show && (
        <motion.button
          animate={{ scale: 1 }}
          exit={{ scale: 0 }}
          className="origin-bottom-right rounded-full bg-pri absolute right-5 bottom-20 w-[70px] h-[70px]"
        >
          <Link
            href="compose/post"
            className="absolute inset-0 flex justify-center items-center text-5xl rounded-full"
            style={{
              color: "white"
            }}
          >
            +
          </Link>
        </motion.button>
      )}
    </>
  );
}

export function HomeContent() {
  const homeEmblaContext = useContext(HomeEmblaContext);
  if (!homeEmblaContext) return;
  const { emblaRef, activeTab, show } = homeEmblaContext;

  return (
    <div className="flex flex-col h-dvh bg-background pt-30">
      <PostsCarousel
        activeTab={activeTab}
        postCategory={[
          { query: queryForYouPosts },
          { query: queryFollowingPosts }
        ]}
        emblaRef={emblaRef}
      />

      <AnimatePresence>
        {show && (
          <Suspense>
            <ComposePostButton />
          </Suspense>
        )}
      </AnimatePresence>
    </div>
  );
}
