"use client";

import { queryFollowingPosts, queryForYouPosts } from "../hooks-server";

import { PostsCarousel } from "./PostsCarousel";
import { HomeEmblaContext } from "./RootContent";
import { useContext } from "react";

export function HomeContent() {
  const homeEmblaContext = useContext(HomeEmblaContext);
  if (!homeEmblaContext) return;
  const { emblaRef, activeTab } = homeEmblaContext;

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
    </div>
  );
}
