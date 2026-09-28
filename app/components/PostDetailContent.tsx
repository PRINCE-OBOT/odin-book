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
  PostDetailsHeader,
  PostUserDetails,
  UserDetailsWrap
} from "./PostUi";
import { useCommentLikeMutation } from "../query-mutations/comment-like-mutation";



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


export function PostDetailContent({ postId }: { postId: string }) {
  useLockScroll();

  const postLikeMutation = usePostLikeMutation(postId);
  const repostMutation = useRepostMutation(postId);
  const bookmarkMutation = useBookmarkMutation(postId);
  const followMutation = useFollowMutation(postId);
  const commentLikeMutation = useCommentLikeMutation();

  const { data } = usePost(postId);

  if (!data) return <div>Skeleton: useful on page refresh</div>;

  return (
    <DetailsWrap>
      <PostDetailsHeader />

      <div className="flex flex-col gap-y-2 pt-8">
        <PostUserDetails data={data} handleMutation={followMutation} />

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
