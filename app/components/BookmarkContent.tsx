"use client";

import { usePagination } from "../hooks";
import { queryBookmarks } from "../hooks-server";
import { PagesBookmarkProp } from "../query-mutations/bookmark-mutation";
import { queryKeys } from "../utils/helper";
import { CategoryProps } from "../utils/type";
import { PostCard } from "./PostsCarousel";
import { PostListSkeleton } from "./Skeleton";
import { Spinner } from "./Ui";

function BookmarkList({ category }: { category: CategoryProps }) {
  const { observerRef, data, isLoading, isFetchingNextPage, hasNextPage } =
    usePagination({
      category
    });

  queryKeys.currentPosts = category.queryKey;

  const bookmarks = data?.pages
    ?.map((page) => (page as PagesBookmarkProp)?.bookmarks)
    ?.flat();

  return (
    <>
      {!data && <PostListSkeleton />}
      <div className="flex flex-col pt-18">
        {bookmarks?.map((bookmark) => (
          <PostCard key={bookmark?.id} post={bookmark?.post} />
        ))}

        {isFetchingNextPage && (
          <div className="flex justify-center items-center text-faint gap-x-2">
            <Spinner />
            Loading more...
          </div>
        )}
        {!hasNextPage && !isLoading && (
          <div className="text-center text-faint">No more posts</div>
        )}

        <div ref={observerRef} className="h-2"></div>
      </div>
    </>
  );
}

export function BookmarkContent() {
  return (
    <div className="h-dvh bg-background  max-w-tablet m-auto">
      <BookmarkList
        category={{
          query: queryBookmarks,
          queryKey: queryKeys.bookmarks
        }}
      />{" "}
    </div>
  );
}
