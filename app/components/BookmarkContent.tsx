"use client";

import { queryBookmarks } from "../hooks-server";
import { PostCard } from "./PostsCarousel";

function PostList() {
  const { isPending, data } = queryBookmarks();

  if (!data) return <div>Bookmark Skeleton </div>;

  return (
    <div className="flex-1 flex flex-col gap-y-4 pt-18">
      {/* should remove the index as key and bookmark.post.id instead */}
      {data?.map((bookmark, index) => (
        <PostCard key={index} post={bookmark.post} />
      ))}
    </div>
  );
}

export function BookmarkContent() {
  return (
    <div className="flex flex-col h-dvh bg-background">
      <PostList />
    </div>
  );
}
