"use client";

import { useEffect, useRef } from "react";
import { usePagination } from "../hooks";
import { queryBookmarks } from "../hooks-server";
import { queryKeys } from "../utils/helper";
import { PostCard } from "./PostsCarousel";

function BookmarkList({ category }) {
  const { observerRef, data, isLoading, isFetchingNextPage, hasNextPage } =
    usePagination({
      category
    });

  queryKeys.currentPosts = category.queryKey;

  const bookmarks = data?.pages?.map((page) => page?.bookmarks)?.flat();

  return (
    <>
      {!data && <div>bookmark skeleton</div>}
      <div className="flex flex-col pt-18">
        {bookmarks?.map((bookmark) => (
          <PostCard key={bookmark.id} post={bookmark.post} />
        ))}

        {isFetchingNextPage && (
          <div className="text-black">Loading more...</div>
        )}
        {!hasNextPage && !isLoading && <div className="">No more posts</div>}
        
        <div ref={observerRef} className="h-2"></div>
      </div>
    </>
  );
}

export function BookmarkContent() {
  return (
    <div className="flex flex-col h-dvh bg-background">
      <BookmarkList
        category={{
          query: queryBookmarks,
          queryKey: queryKeys.bookmarks
        }}
      />{" "}
    </div>
  );
}
