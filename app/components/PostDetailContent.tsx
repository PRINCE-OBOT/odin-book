"use client";

import { Period, ProfileImg } from "@/app/components/Ui";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useContext, useEffect } from "react";
import TimeAgo from "react-timeago";
import { queryComments, queryPost } from "../hooks-server";
import { socket } from "../lib/socket-io-client";
import { useBookmarkMutation } from "../query-mutations/bookmark-mutation";
import { useCommentLikeMutation } from "../query-mutations/comment-like-mutation";
import { useFollowMutation } from "../query-mutations/follow-mutation";
import { usePostLikeMutation } from "../query-mutations/post-like-mutation";
import { useRepostMutation } from "../query-mutations/repost-mutation";
import { AuthContext, queryKeys, TimeAgoFormatter } from "../utils/helper";
import { Comment, NotificationPost, Post } from "../utils/type";
import {
  Content,
  DetailsWrap,
  LikeButton,
  PostCardFooter,
  PostDetailsHeader,
  PostUserDetails
} from "./PostUi";
import { CommentListSkeleton, PostSkeleton } from "./Skeleton";

type CommentLikeMutationProps = ReturnType<typeof useCommentLikeMutation>;

export function PostDetailContent({ postId }: { postId: string }) {
  const userObj = useContext(AuthContext);
  if (!userObj) return;
  const user = userObj.user;

  const { data } = queryPost(postId);

  const { data: comments } = queryComments(postId);

  const postLikeMutation = usePostLikeMutation({
    profileId: data?.authorId || ""
  });
  const repostMutation = useRepostMutation({ profileId: data?.authorId ?? "" });

  const bookmarkMutation = useBookmarkMutation();
  const followMutation = useFollowMutation({});

  const commentLikeMutation = useCommentLikeMutation({ postId });

  useEffect(() => {
    if (postLikeMutation.isSuccess) {
      socket.emit("unseen-notification-count", {
        profileId: data?.authorId,
        action: "increment"
      });

      postLikeMutation.reset();
    }
  }, [postLikeMutation.isSuccess]);

  const isUserMe = data?.author?.username === user?.username;

  useEffect(() => {
    queryKeys.currentPost = [postId];
    queryKeys.currentComments = ["comments", postId];
  }, [postId]);

  if (!data) {
    return <PostSkeleton />;
  }

  return (
    <DetailsWrap>
      <PostDetailsHeader />

      <div className="flex flex-col gap-y-2 pt-8">
        <PostUserDetails
          data={data}
          handleMutation={followMutation}
          isUserMe={isUserMe}
        />

        <Content
          text={data.caption}
          mediaType={data.mediaType}
          mediaUrl={data.mediaUrl}
        />

        <PostCardFooter
          post={data}
          postLikeMutation={postLikeMutation}
          repostMutation={repostMutation}
          bookmarkMutation={bookmarkMutation}
          iconSize={20}
        />

        <div className="border-b-[0.1px] border-b-faint-lg pt-1"></div>

        {comments && (
          <CommentList
            post={data}
            comments={comments}
            commentLikeMutation={commentLikeMutation}
          />
        )}
      </div>
    </DetailsWrap>
  );
}

function CommentCard({
  post,
  comment,
  commentLikeMutation
}: {
  post: Post | NotificationPost;
  comment: Comment;
  commentLikeMutation: CommentLikeMutationProps;
}) {
  useEffect(() => {
    if (commentLikeMutation.isSuccess) {
      socket.emit("unseen-notification-count", {
        profileId: comment?.authorId,
        action: "increment"
      });

      commentLikeMutation.reset();
    }
  }, [commentLikeMutation.isSuccess]);

  if (!comment) return;

  const liked = comment?.likes?.length > 0;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0 }}
        className="flex flex-1 gap-x-2 py-2"
      >
        <Link href={`/${comment?.author?.username!}`} className="flex">
          <ProfileImg profileImgUrl={comment?.author?.profileImgUrl!} />
        </Link>

        <div className="flex-1 flex flex-col gap-y-2">
          <Link
            href={`/posts/${post.id}/comments/${comment.id}`}
            className="flex-1 flex flex-col gap-y-2"
          >
            <div className="flex gap-x-2 text-gray-400 max-w-fit ">
              <div className="flex-[0_0_fit] text-black font-bold">
                {comment?.author?.name}
              </div>
              <div className="overflow-x-hidden text-ellipsis text-nowrap">
                {comment?.author?.username}
              </div>
              <Period />
              <div className="text-nowrap">
                {" "}
                <TimeAgo
                  date={comment.createdAt}
                  formatter={TimeAgoFormatter}
                />
              </div>
            </div>

            <Content
              text={comment.content}
              mediaType={comment.commentMediaType}
              mediaUrl={comment.commentMediaUrl}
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
      </motion.div>
    </AnimatePresence>
  );
}

function CommentList({
  post,
  comments,
  commentLikeMutation
}: {
  post: Post | NotificationPost;
  comments: Comment[];
  commentLikeMutation: CommentLikeMutationProps;
}) {
  return (
    <div>
      {comments ? (
        <>
          {comments?.map((comment) => (
            <CommentCard
              post={post}
              key={comment.id}
              comment={comment}
              commentLikeMutation={commentLikeMutation}
            />
          ))}
          <div className="border-b-[0.1px] border-b-faint-lg pt-1"></div>
        </>
      ) : (
        <CommentListSkeleton />
      )}
    </div>
  );
}
