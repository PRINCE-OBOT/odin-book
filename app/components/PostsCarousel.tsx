"use client";

import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useContext, useEffect } from "react";
import TimeAgo from "react-timeago";
import { usePagination } from "../hooks";
import { socket } from "../lib/socket-io-client";
import {
  PagesPostProp,
  useBookmarkMutation
} from "../query-mutations/bookmark-mutation";
import { usePostLikeMutation } from "../query-mutations/post-like-mutation";
import { useRepostMutation } from "../query-mutations/repost-mutation";
import { AuthContext, queryKeys, TimeAgoFormatter } from "../utils/helper";
import type { CategoryProps, Post, PostsCarouselProps } from "../utils/type";
import { Content, PostCardFooter } from "./PostUi";
import { PostListSkeleton } from "./Skeleton";
import { Period, ProfileImg, Spinner } from "./Ui";

interface PostCardProps {
  post?: Post;
  profileId?: string;
  page?: "forYou" | "following";
}

function PostCardHeader({ post }: { post: Post }) {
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

function PostCardMain({ post }: { post: Post }) {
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

function PostCardProfile({
  post,
  router
}: {
  post: Post;
  router: AppRouterInstance;
}) {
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

  const userObj = useContext(AuthContext);
  if (!userObj) return;
  const user = userObj.user;

  const isUserMe = profileId === user?.id;

  const postLikeMutation = usePostLikeMutation({ profileId: profileId || "", isUserMe });
  const repostMutation = useRepostMutation({ profileId: profileId || "", isUserMe });
  const bookmarkMutation = useBookmarkMutation();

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
  category: CategoryProps;
  profileId?: string;
}

export function PostList({ category, profileId }: PostListProps) {
  const { observerRef, data, isLoading, isFetchingNextPage, hasNextPage } =
    usePagination({
      profileId,
      category
    });

  useEffect(() => {
    queryKeys.currentPosts = category.queryKey;
  }, []);

  const posts = data?.pages
    ?.map((page) => (page as PagesPostProp)?.posts)
    ?.flat();

  if (!data) return <PostListSkeleton />;

  return (
    <>
      <div className="flex-1 flex flex-col gap-y-4">
        {posts?.map((post) => (
          <PostCard key={post?.id} post={post} profileId={profileId} />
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

export function PostsCarousel({ children, emblaRef }: PostsCarouselProps) {
  return (
    <div className="flex-1">
      <div className="py-2">
        <div className="embla__viewport" ref={emblaRef}>
          <div className="embla__container">{children}</div>
        </div>
      </div>
    </div>
  );
}
