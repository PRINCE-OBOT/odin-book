"use client";

import { useScrollHistory } from "../hooks";
import { ScrollHistory } from "../utils/type";
import type { PostProps } from "./PostsCarousel";

import { PostsCarousel } from "./PostsCarousel";
import { HomeEmblaContext } from "./RootContent";
import { useContext, useEffect } from "react";

interface HomeContentProps {
  forYouPosts: PostProps[];
  followingPosts: PostProps[];
}

export function HomeContent({ forYouPosts, followingPosts }: HomeContentProps) {
  // const forYouPost = useForYouPosts()
  // const followingPosts = useFollowingPosts()

  const homeEmblaContext = useContext(HomeEmblaContext);
  if (!homeEmblaContext) return;
  const { emblaRef, activeTab } = homeEmblaContext;

  const page = (["forYouPost", "following"] as ScrollHistory[])[activeTab];
  const { scrollHistory } = useScrollHistory({ page });



  return (
    <div className="flex flex-col h-dvh bg-background pt-30">
      <PostsCarousel
        postCategory={[forYouPosts, followingPosts]}
        emblaRef={emblaRef}
      />
    </div>
  );
}
