"use client";

import type { PostProps } from "./PostsCarousel";

import { PostsCarousel } from "./PostsCarousel";
import { motion, AnimatePresence } from "motion/react";
import { useFollowingPosts, useForYouPosts, useScroll } from "../hooks";
import { EmblaContext } from "./RootContent";
import { useContext } from "react";
import Link from "next/link";

interface HomeContentProps {
  forYouPosts: PostProps[];
  followingPosts: PostProps[];
}

export function HomeContent({ forYouPosts, followingPosts }: HomeContentProps) {
  const { show } = useScroll();
  // const forYouPost = useForYouPosts()
  // const followingPosts = useFollowingPosts()

  const emblaContext = useContext(EmblaContext);
  if (!emblaContext) return;
  const { emblaRef } = emblaContext;

  return (
    <div className="flex flex-col h-dvh bg-background pt-30">
      <PostsCarousel
        postCategory={[forYouPosts, followingPosts]}
        emblaRef={emblaRef}
      />

      <AnimatePresence>
        {show && (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className="origin-bottom-right rounded-full bg-pri fixed left-[calc(50dvw+calc(var(--mobile)/2))] translate-x-[calc(-100%-20px)] bottom-20 w-[70px] h-[70px]"
          >
            <Link
              href="compose/post"
              className="absolute inset-0 flex justify-center items-center text-5xl rounded-full"
            >
              +
            </Link>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
