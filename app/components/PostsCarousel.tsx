"use client";

import { Period, ProfileImg, Spinner } from "./Ui";
import type { Post, PostsCarouselProps } from "../utils/type";
import Link from "next/link";
import { usePostLikeMutation } from "../query-mutations/post-like-mutation";
import { useRepostMutation } from "../query-mutations/repost-mutation";
import { useContext, useEffect, useRef, useState } from "react";
import { useBookmarkMutation } from "../query-mutations/bookmark-mutation";
import { Content, PostCardFooter } from "./PostUi";
import { usePathname, useRouter } from "next/navigation";
import { socket } from "../lib/socket-io-client";
import { AuthContext, queryKeys, TimeAgoFormatter } from "../utils/helper";
import TimeAgo from "react-timeago";
import { useQueryClient } from "@tanstack/react-query";
import {
  queryFollowingPosts,
  queryForYouPosts,
  queryPosts,
  queryPostsLikedByMe,
  queryPostsRepliedByMe,
  queryPostsRepostedByMe
} from "../hooks-server";
import { usePagination } from "../hooks";

interface PostCardProps {
  post: Post;
  profileId: string;
  page?: "forYou" | "following";
}

function PostCardHeader({ post }) {
  {
    /* 
      `max-w-fit` allow the container to shrink extremely, thus enabling it content to have the ellipsis, 
      unlike self-start, that does not assure the container it can be shrink lower than it content size
      */
  }
  return (
    <div className="flex gap-x-2 text-gray-400 ">
      <div className="text-black font-bold overflow-x-hidden text-ellipsis text-nowrap">
        {post?.author?.name}
      </div>
      <div className="overflow-x-hidden text-ellipsis text-nowrap">
        {post?.author?.username}
      </div>
      <Period />
      <div className="text-nowrap">
        <TimeAgo date={post.createdAt} formatter={TimeAgoFormatter} />
      </div>
    </div>
  );
}

function PostCardMain({ post }) {
  return (
    <Link href={`/posts/${post.id}`}>
      <PostCardHeader post={post} />

      <Content
        text={post.caption}
        mediaUrl={post.mediaUrl}
        mediaType={post.mediaType}
      />
    </Link>
  );
}

function PostCardProfile({ post, router }) {
  return (
    <>
      {post.author?.profileImgUrl ? (
        <div
          onClick={() =>
            router.push(`/${post.author?.username}?postId=${post.id}`)
          }
        >
          <ProfileImg profileImgUrl={post.author.profileImgUrl} />
        </div>
      ) : (
        ""
      )}
    </>
  );
}

export function PostCard({ post, profileId }: PostCardProps) {
  const router = useRouter();

  const { user } = useContext(AuthContext);

  const isUserMe = profileId === user?.id;

  const postLikeMutation = usePostLikeMutation({ profileId, isUserMe });
  const repostMutation = useRepostMutation({ profileId, isUserMe });
  const bookmarkMutation = useBookmarkMutation({});

  useEffect(() => {
    if (postLikeMutation.isSuccess) {
      socket.emit("unseen-notification-count", {
        profileId: post?.authorId,
        action: "increment"
      });

      postLikeMutation.reset();
    }
  }, [postLikeMutation.isSuccess]);

  if (!post) return;

  return (
    <div className="flex flex-1 gap-x-2 p-2">
      <PostCardProfile post={post} router={router} />

      <div className="flex-1 flex flex-col gap-y-2">
        <PostCardMain post={post} />

        <PostCardFooter
          post={post}
          postLikeMutation={postLikeMutation}
          repostMutation={repostMutation}
          bookmarkMutation={bookmarkMutation}
          iconSize={14}
        />
      </div>
    </div>
  );
}

interface PostListProps {
  category: { page: string; fn: () => { data: {} } };
}

export function PostList({ category, profileId }: PostListProps) {
  const { observerRef, data, isLoading, isFetchingNextPage, hasNextPage } =
    usePagination({
      profileId,
      category
    });

  queryKeys.currentPosts = category.queryKey;

  const posts = data?.pages?.map((page) => page?.posts)?.flat();

  if (!data) return <div>post skeleton</div>;

  return (
    <>
      {/* {!data && <div>post skeleton</div>} */}
      <div className="flex-1 flex flex-col gap-y-4">
        {posts?.map((post) => (
          <PostCard key={post.id} post={post} profileId={profileId} />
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

export function PostsCarousel({
  profileId,
  pathname,
  activeTab,
  emblaRef
}: PostsCarouselProps) {
  const path = usePathname();

  return (
    <div className="flex-1">
      <div className="py-2">
        <div className="embla__viewport" ref={emblaRef}>
          <div className="embla__container">
            <div className="embla__slide" key={0}>
              {activeTab === 0 && "/" === path && (
                <PostList
                  category={{
                    query: queryForYouPosts,
                    queryKey: queryKeys.forYou
                  }}
                  profileId={profileId}
                />
              )}

              {activeTab === 0 && pathname !== "/" && (
                <PostList
                  category={{ query: queryPosts, queryKey: queryKeys.myPosts }}
                  profileId={profileId}
                />
              )}
            </div>
            <div className="embla__slide" key={1}>
              {activeTab === 1 && "/" === path && (
                <PostList
                  category={{
                    query: queryFollowingPosts,
                    queryKey: queryKeys.following
                  }}
                  profileId={profileId}
                />
              )}

              {activeTab === 2 && pathname !== "/" && (
                <PostList
                  category={{
                    query: queryPostsRepliedByMe,
                    queryKey: queryKeys.repliedByMe
                  }}
                  profileId={profileId}
                />
              )}
            </div>

            <div className="embla__slide" key={2}>
              {activeTab === 2 && pathname !== "/" && (
                <PostList
                  category={{
                    query: queryPostsRepostedByMe,
                    queryKey: queryKeys.repostedByMe
                  }}
                  profileId={profileId}
                />
              )}
            </div>

            <div className="embla__slide" key={3}>
              {activeTab === 3 && pathname !== "/" && (
                <PostList
                  category={{
                    query: queryPostsLikedByMe,
                    queryKey: queryKeys.postsLikedByMe
                  }}
                  profileId={profileId}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
