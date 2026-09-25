"use client";

import { Bookmark, Heart, MessageCircle, Repeat2 } from "lucide-react";
import {
  AnimateCount,
  AnimateCountWrap,
  AnimateHeartSpring,
  Period,
  PostActionButton,
  ProfileImg
} from "@/app/components/Ui";
import { obj } from "@/app/page";
import { ArrowLeft } from "lucide-react";
import { createFollow, undoFollow } from "../lib/actions/follow";
import { useActionState, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { usePost } from "../hooks-server";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useLockScroll } from "../hooks";
import { useFollowMutation } from "../query-mutations/follow-mutation";
import { usePostLikeMutation } from "../query-mutations/post-like-mutation";
import { useRepostMutation } from "../query-mutations/repost-mutation";
import { useBookmarkMutation } from "../query-mutations/bookmark-mutation";
import { LikeButton, PostCardFooter } from "./PostUi";
import { useCommentLikeMutation } from "../query-mutations/comment-like-mutation";

const postActionButtonSizeSm = 13;

function PostDetailsHeader() {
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

function FollowButton({ isUserMe, data, handleMutation }) {
  const followed = data.author.followers.length > 0;

  return (
    <>
      {!isUserMe && (
        <button
          onClick={() => handleMutation.mutate()}
          className={`${followed ? "bg-black text-white" : "bg-white text-black"} px-4 py-1 font-bold rounded-3xl border-1 border-white`}
        >
          {followed ? "Following" : "Follow"}
        </button>
      )}
    </>
  );
}

function CommentCard({ data, comment, commentLikeMutation }) {
  const liked = comment.likes.length > 0;

  return (
    <div className="flex flex-1 gap-x-2 py-2">
      <ProfileImg profileImgUrl={data?.mediaUrl} />

      <div className="flex-1 flex flex-col gap-y-2">
        <Link href={`/posts/${"post.id"}?previousPage=${"page"}`}>
          <div className="flex gap-x-2 text-gray-400 max-w-fit ">
            <div className="flex-1 text-white font-bold overflow-x-hidden text-ellipsis text-nowrap">
              {"post.author.name"}
            </div>
            <div className="flex-1 overflow-x-hidden text-ellipsis text-nowrap">
              {"post.author.username"}
            </div>
            <Period />
            <div className="text-nowrap">{"3"} Aug</div>
          </div>

          <div className="whitespace-pre-wrap text-sm">{"post.caption"}</div>

          <img
            className="flex-1 max-w-[400px] max-h-[460px] lg:max-w-[700px] lg:max-h-[360px] object-cover rounded-lg"
            src={`${"ost.mediaUrl"}`}
            alt=""
          />
        </Link>

        <div className="flex justify-between lg:max-w-[500px]">
          <LikeButton
            handleMutation={commentLikeMutation}
            iconSize={14}
            liked={liked}
            data={comment}
          />
        </div>
      </div>
    </div>
  );
}

function CommentList({ data, commentLikeMutation }) {
  return (
    <div className=" border-y-[0.1px] border-y-faint-lg pt-1">
      {data.comments.map((comment) => (
        <CommentCard
          data={data}
          key={comment.id}
          comment={comment}
          commentLikeMutation={commentLikeMutation}
        />
      ))}
    </div>
  );
}

function PostDetailUserData({ data, previousPage, handleMutation }) {
  return (
    <div className="flex gap-x-2 items-center">
      <ProfileImg profileImgUrl={data?.author?.profileImgUrl} />

      <div className="flex-1">
        <div>{obj.author.name}</div>
        <div className="text-faint">{data?.author?.username}</div>
      </div>

      <FollowButton
        // Add condition to check if user is me before showing the follow button
        // check if the postId is equal to the user id
        isUserMe={false}
        data={data}
        previousPage={previousPage}
        handleMutation={handleMutation}
      />
    </div>
  );
}

function PostDetailMain({ data }) {
  return (
    <>
      <div className="whitespace-pre-wrap text-md">{data?.caption}</div>

      <img
        className="flex-1 max-w-[480px] max-h-[460px] lg:max-w-[700px] lg:max-h-[360px] object-cover rounded-lg"
        src={data?.mediaUrl}
        alt=""
      />
    </>
  );
}

export function PostDetailContent({ postId }: { postId: string }) {
  useLockScroll();

  const previousPage = useSearchParams().get("previousPage") as
    "forYou" | "following";

  const postLikeMutation = usePostLikeMutation(postId, previousPage);
  const repostMutation = useRepostMutation(postId, previousPage);
  const bookmarkMutation = useBookmarkMutation(postId, previousPage);
  const followMutation = useFollowMutation(postId, previousPage);
  const commentLikeMutation = useCommentLikeMutation(postId, previousPage);

  const { data } = usePost(postId, previousPage as "following" | "forYou");

  if (!data) return <div>Skeleton: useful on page refresh</div>;

  return (
    <div className="pt-4 max-w-mobile m-auto">
      <PostDetailsHeader />

      <div className="flex flex-col gap-y-2 pt-8">
        <PostDetailUserData
          data={data}
          previousPage={previousPage}
          handleMutation={followMutation}
        />

        <PostDetailMain data={data} />

        <PostCardFooter
          post={data}
          postLikeMutation={postLikeMutation}
          repostMutation={repostMutation}
          bookmarkMutation={bookmarkMutation}
          iconSize={20}
          page={previousPage}
        />

        {data?.comments?.length > 0 ? (
          <CommentList data={data} commentLikeMutation={commentLikeMutation} />
        ) : (
          ""
        )}
      </div>
    </div>
  );
}
