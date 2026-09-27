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
import {
  Content,
  DetailsWrap,
  LikeButton,
  Names,
  PostCardFooter,
  UserDetailsWrap
} from "./PostUi";
import { useCommentLikeMutation } from "../query-mutations/comment-like-mutation";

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
      <Link href="/username" className="flex">
        <ProfileImg profileImgUrl={data?.mediaUrl} />
      </Link>

      <div className="flex-1 flex flex-col gap-y-2">
        <Link
          href={`/posts/${data.id}/comments/${comment.id}`}
          className="flex-1 flex flex-col gap-y-2"
        >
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
            className="flex-1 max-w-[300px] max-h-[130px] lg:max-w-[700px] lg:max-h-[360px] object-cover rounded-lg"
            src={`${"/hero_page_image.jpg"}`}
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

function PostUserDetails({ data, previousPage, handleMutation }) {
  return (
    <UserDetailsWrap>
      <ProfileImg profileImgUrl={data?.author?.profileImgUrl} />

      <Names data={data} />

      <FollowButton
        // Add condition to check if user is me before showing the follow button
        // check if the postId is equal to the user id
        isUserMe={false}
        data={data}
        handleMutation={handleMutation}
      />
    </UserDetailsWrap>
  );
}


export function PostDetailContent({ postId }: { postId: string }) {
  useLockScroll();

  const previousPage = useSearchParams().get("previousPage") as
    "forYou" | "following";

  const postLikeMutation = usePostLikeMutation(postId);
  const repostMutation = useRepostMutation(postId);
  const bookmarkMutation = useBookmarkMutation(postId);
  const followMutation = useFollowMutation(postId);
  const commentLikeMutation = useCommentLikeMutation(postId);

  const { data } = usePost(postId);

  if (!data) return <div>Skeleton: useful on page refresh</div>;

  return (
    <DetailsWrap>
      <PostDetailsHeader />

      <div className="flex flex-col gap-y-2 pt-8">
        <PostUserDetails
          data={data}
          previousPage={previousPage}
          handleMutation={followMutation}
        />

        <Content text={data.caption} imgUrl={data.mediaUrl} />

        <PostCardFooter
          post={data}
          postLikeMutation={postLikeMutation}
          repostMutation={repostMutation}
          bookmarkMutation={bookmarkMutation}
          iconSize={20}
        />

        {data?.comments?.length > 0 ? (
          <CommentList data={data} commentLikeMutation={commentLikeMutation} />
        ) : (
          ""
        )}
      </div>
    </DetailsWrap>
  );
}
