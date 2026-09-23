"use client";

import { useFollowingPosts, useForYouPosts } from "../hooks-server";
import type { PostProps } from "./PostsCarousel";

import { PostsCarousel } from "./PostsCarousel";
import { HomeEmblaContext } from "./RootContent";
import { useContext } from "react";

interface HomeContentProps {
  forYouPosts: PostProps[];
  followingPosts: PostProps[];
}

export function HomeContent({ forYouPosts, followingPosts }: HomeContentProps) {
  const homeEmblaContext = useContext(HomeEmblaContext);
  if (!homeEmblaContext) return;
  const { emblaRef, activeTab } = homeEmblaContext;

  return (
    <div className="flex flex-col h-dvh bg-background pt-30">
      <PostsCarousel
        activeTab={activeTab}
        postCategory={[
          { fn: useForYouPosts, page: "forYou" },
          { fn: useFollowingPosts, page: "following" }
        ]}
        emblaRef={emblaRef}
      />
    </div>
  );
}
