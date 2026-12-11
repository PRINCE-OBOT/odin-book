"use client";

import {
  ArrowLeft,
  Bookmark,
  Heart,
  MessageCircle,
  Repeat2
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { Comment, NotificationPost, Post } from "../utils/type";
import {
  BookmarkMutationProps,
  CommentLikeMutationProps,
  FollowMutationProps,
  PostLikeMutationProps,
  RepostMutationProps
} from "./CommentDetailsContent";
import {
  AnimateCount,
  AnimateCountWrap,
  AnimateHeartSpring,
  PostActionButton,
  ProfileImg
} from "./Ui";

export function LikeButton({
  handleMutation,
  iconSize,
  liked,
  data
}: {
  handleMutation: CommentLikeMutationProps | PostLikeMutationProps;
  iconSize: number;
  data: Comment | Post | NotificationPost;
  liked: boolean;
}) {
  const [isLayoutAnimating, setIsLayoutAnimating] = useState(false);

  return (
    <PostActionButton
      buttonId="toggle-like"
      onClick={() =>
        handleMutation.mutate({ id: data.id, liked, authorId: data.authorId })
      }
      isLayoutAnimating={isLayoutAnimating}
    >
      <AnimateHeartSpring boolean={liked}>
        <Heart
          size={iconSize}
          className={`${liked ? "fill-like stroke-like" : "fill-transparent"}`}
        />
      </AnimateHeartSpring>

      <AnimateCountWrap boolean={liked} style="text-like">
        <AnimateCount
          count={data?._count?.likes!}
          boolean={liked}
          setIsLayoutAnimating={setIsLayoutAnimating}
        />
      </AnimateCountWrap>
    </PostActionButton>
  );
}

function RepostButton({
  handleMutation,
  iconSize,
  reposted,
  data
}: {
  handleMutation: RepostMutationProps;
  iconSize: number;
  data: Post | NotificationPost;
  reposted: boolean;
}) {
  const [isLayoutAnimating, setIsLayoutAnimating] = useState(false);

  return (
    <PostActionButton
      buttonId="toggle-repost"
      onClick={() => handleMutation.mutate({ postId: data.id, reposted })}
      isLayoutAnimating={isLayoutAnimating}
    >
      <Repeat2
        size={iconSize}
        className={`${reposted ? "stroke-repost" : "fill-transparent"}`}
      />
      <AnimateCountWrap boolean={reposted} style="text-repost">
        <AnimateCount
          count={data?._count?.reposts!}
          boolean={reposted}
          setIsLayoutAnimating={setIsLayoutAnimating}
        />
      </AnimateCountWrap>
    </PostActionButton>
  );
}

function CommentButton({
  iconSize,
  data
}: {
  iconSize: number;
  data: Post | NotificationPost;
}) {
  return (
    <Link
      href={`/compose/comment?postId=${data.id}`}
      className="flex-1 items-center"
    >
      <PostActionButton buttonId="comment" isLayoutAnimating={false}>
        <MessageCircle size={iconSize} />
        <div>{data?._count?.comments}</div>
      </PostActionButton>
    </Link>
  );
}

function BookmarkButton({
  handleMutation,
  iconSize,
  bookmarked,
  data
}: {
  handleMutation: BookmarkMutationProps;
  iconSize: number;
  data: Post | NotificationPost;
  bookmarked: boolean;
}) {
  const [isLayoutAnimating, setIsLayoutAnimating] = useState(false);

  return (
    <PostActionButton
      buttonId="toggle-bookmark"
      onClick={() => handleMutation.mutate({ postId: data.id, bookmarked })}
      isLayoutAnimating={isLayoutAnimating}
    >
      <Bookmark
        size={iconSize}
        className={`${bookmarked ? "stroke-pri fill-pri" : "fill-none"}`}
      />
      <AnimateCountWrap boolean={bookmarked} style="text-pri">
        <AnimateCount
          count={data?._count?.bookmarks!}
          boolean={bookmarked}
          setIsLayoutAnimating={setIsLayoutAnimating}
        />
      </AnimateCountWrap>
    </PostActionButton>
  );
}

export function PostDetailsHeader() {
  const router = useRouter();

  return (
    <div className="flex items-center gap-x-4">
      <button onClick={() => router.back()}>
        <ArrowLeft />
      </button>
      <h2>Post</h2>
    </div>
  );
}

export function FollowButton({
  isUserMe,
  data,
  handleMutation
}: {
  data: Post | NotificationPost;
  handleMutation: FollowMutationProps;
  isUserMe: boolean;
}) {
  if (!data?.author) return;

  const followed = data?.author.followers.length > 0;

  return (
    <>
      {!isUserMe && (
        <button
          onClick={() =>
            handleMutation.mutate({ followed, followerId: data.authorId })
          }
          className={`${followed ? "bg-black text-white" : "bg-white text-black"} px-6 py-2 font-bold rounded-3xl border border-black-trans`}
        >
          {followed ? "Following" : "Follow"}
        </button>
      )}
    </>
  );
}

export function PostUserDetails({
  data,
  handleMutation,
  isUserMe
}: {
  data: Post | NotificationPost;
  handleMutation: FollowMutationProps;
  isUserMe: boolean;
}) {
  const profileImgUrl = data?.author?.profileImgUrl;

  return (
    <UserDetailsWrap>
      <Link href={`/${data?.author?.username}`}>
        <ProfileImg profileImgUrl={profileImgUrl!} />
      </Link>

      <Names data={data} />

      <FollowButton
        isUserMe={isUserMe}
        data={data}
        handleMutation={handleMutation}
      />
    </UserDetailsWrap>
  );
}

export function DetailsWrap({ children }: { children: React.ReactNode }) {
  return <div className="pt-4  max-w-tablet m-auto">{children}</div>;
}

export function UserDetailsWrap({ children }: { children: React.ReactNode }) {
  return <div className="flex gap-x-2 items-center">{children}</div>;
}

export function Names({ data }: { data: Comment | Post | NotificationPost }) {
  return (
    <div className="flex-1 text-sm">
      <div>{data?.author?.name}</div>
      <div className="text-faint">{data?.author?.username}</div>
    </div>
  );
}

export function Content({
  text,
  mediaType,
  mediaUrl
}: {
  text: string | null;
  mediaType: string | null;
  mediaUrl: string | null;
}) {
  return (
    <>
      <div className="text-md">{text}</div>
      {mediaType?.startsWith("image/") && (
        <img
          className="max-w-100 h-auto max-h-100 object-contain rounded-lg"
          src={mediaUrl!}
          loading="lazy"
          alt=""
        />
      )}
      {mediaType?.startsWith("video/") && (
        <video
          className="w-full max-w-100 max-h-98 lg:max-w-175 object-contain rounded-lg"
          src={mediaUrl!}
          controls
          loop
        />
      )}
    </>
  );
}

export function PostCardFooter({
  post,
  postLikeMutation,
  repostMutation,
  bookmarkMutation,
  iconSize
}: {
  post: Post | NotificationPost;
  postLikeMutation: PostLikeMutationProps;
  repostMutation: RepostMutationProps;
  bookmarkMutation: BookmarkMutationProps;
  iconSize: number;
}) {
  if (
    post?.likes === undefined ||
    post?.reposts === undefined ||
    post.bookmarks === undefined
  )
    return;

  const liked = post?.likes?.length > 0;
  const reposted = post.reposts.length > 0;
  const bookmarked = post.bookmarks.length > 0;

  return (
    <div className="flex justify-between lg:max-w-125 pt-2">
      <CommentButton iconSize={iconSize} data={post} />

      <RepostButton
        handleMutation={repostMutation}
        iconSize={iconSize}
        reposted={reposted}
        data={post}
      />

      <LikeButton
        handleMutation={postLikeMutation}
        iconSize={iconSize}
        liked={liked}
        data={post}
      />

      <BookmarkButton
        handleMutation={bookmarkMutation}
        iconSize={iconSize}
        bookmarked={bookmarked}
        data={post}
      />
    </div>
  );
}
