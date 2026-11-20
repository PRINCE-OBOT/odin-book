"use client";

import {
  ArrowLeft,
  Bookmark,
  Heart,
  MessageCircle,
  Repeat2
} from "lucide-react";
import {
  AnimateCount,
  AnimateCountWrap,
  AnimateHeartSpring,
  PostActionButton,
  ProfileImg
} from "./Ui";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Image from "next/image";

export function LikeButton({ handleMutation, iconSize, liked, data }) {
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
          count={data._count.likes}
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
          count={data._count.reposts}
          boolean={reposted}
          setIsLayoutAnimating={setIsLayoutAnimating}
        />
      </AnimateCountWrap>
    </PostActionButton>
  );
}

function CommentButton({ iconSize, data }) {
  return (
    <Link
      href={`/compose/comment?postId=${data.id}`}
      className="flex-1 items-center"
    >
      <PostActionButton buttonId="comment" isLayoutAnimating={false}>
        <MessageCircle size={iconSize} />
        <div>{data._count.comments}</div>
      </PostActionButton>
    </Link>
  );
}

function BookmarkButton({ handleMutation, iconSize, bookmarked, data }) {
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
          count={data._count.bookmarks}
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

export function FollowButton({ isUserMe, data, handleMutation, queryKeys }) {
  const followed = data.author.followers.length > 0;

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

export function PostUserDetails({ data, handleMutation, queryKeys, isUserMe }) {
  const profileImgUrl = data?.author?.profileImgUrl;

  return (
    <UserDetailsWrap>
      <Link href={`/${data?.author?.username}`}>
        <ProfileImg profileImgUrl={profileImgUrl} />
      </Link>

      <Names data={data} />

      <FollowButton
        // Add condition to check if user is me before showing the follow button
        // check if the postId is equal to the user id
        isUserMe={isUserMe}
        data={data}
        queryKeys={queryKeys}
        handleMutation={handleMutation}
      />
    </UserDetailsWrap>
  );
}

export function DetailsWrap({ children }) {
  return <div className="pt-4">{children}</div>;
}

export function UserDetailsWrap({ children }) {
  return <div className="flex gap-x-2 items-center">{children}</div>;
}

export function Names({ data }) {
  return (
    <div className="flex-1 text-sm">
      <div>{data?.author?.name}</div>
      <div className="text-faint">{data?.author?.username}</div>
    </div>
  );
}

export function Content({ text, mediaType, mediaUrl }) {
  return (
    <>
      <div className="whitespace-pre-wrap text-md">{text}</div>
      {mediaType?.startsWith("image/") && (
        <img
          className="max-w-100 h-auto max-h-100 object-contain rounded-lg"
          src={mediaUrl}
          loading="lazy"
          alt=""
        />
      )}
      {mediaType?.startsWith("video/") && (
        <video
          className="w-full max-w-100 max-h-98 lg:max-w-175 object-contain rounded-lg"
          src={mediaUrl}
          controls
          loop
          alt=""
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
}) {
  const liked = post.likes.length > 0;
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
