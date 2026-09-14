"use client";

import type { PostProps } from "./PostsCarousel";

import {  PostsCarousel } from "./PostsCarousel";
import { motion, AnimatePresence } from "motion/react";
import {  useScroll } from "../hooks";
import { EmblaContext } from "./RootContent";
import { useContext } from "react";



interface HomeContentProps {
  forYouPosts: PostProps[];
  followingPosts: PostProps[];
}
/* 
home header to appear on home page
notification header to appear on noti page

footer to appear on noti, header

note of the header or footer appear
 */

export function HomeContent({ forYouPosts, followingPosts }: HomeContentProps) {
  const { show } = useScroll()
  const emblaContext  = useContext(EmblaContext)
  if(!emblaContext) return
  const { emblaRef } = emblaContext

  return (
    <div className="flex flex-col h-dvh bg-background pt-26">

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
            className="origin-bottom-right rounded-full bg-pri fixed left-[calc(50dvw+calc(var(--mobile)/2))] translate-x-[calc(-100%-20px)] bottom-20 flex justify-center items-center text-5xl w-[70px] h-[70px]"
          >
            +
          </motion.button>
        )}
      </AnimatePresence>

    </div>
  );
}
