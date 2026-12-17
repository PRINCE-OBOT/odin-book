"use client";

import { format } from "date-fns";
import useEmblaCarousel from "embla-carousel-react";
import Link from "next/link";
import { useContext, useEffect } from "react";
import { useLockScroll } from "../hooks";
import { queryComment, queryPost } from "../hooks-server";
import { useBookmarkMutation } from "../query-mutations/bookmark-mutation";
import { useCommentLikeMutation } from "../query-mutations/comment-like-mutation";
import { useFollowMutation } from "../query-mutations/follow-mutation";
import { usePostLikeMutation } from "../query-mutations/post-like-mutation";
import { useRepostMutation } from "../query-mutations/repost-mutation";
import { AuthContext, queryKeys } from "../utils/helper";
import { Comment, NotificationPost, Post } from "../utils/type";
import {
  Content,
  FollowButton,
  LikeButton,
  Names,
  PostCardFooter,
  PostDetailsHeader,
  UserDetailsWrap
} from "./PostUi";
import { CommentSkeleton } from "./Skeleton";
import { Period, ProfileImg } from "./Ui";

export type CommentLikeMutationProps = ReturnType<
  typeof useCommentLikeMutation
>;
export type PostLikeMutationProps = ReturnType<typeof usePostLikeMutation>;
export type RepostMutationProps = ReturnType<typeof useRepostMutation>;
export type BookmarkMutationProps = ReturnType<typeof useBookmarkMutation>;
export type FollowMutationProps = ReturnType<typeof useFollowMutation>;

function DateData({ date }: { date: Date }) {
  return (
    <span className="text-faint">
      <span>{format(date, "h:mm a")}</span>
      <Period />
      <span>{format(date, "d MMM")}</span>
    </span>
  );
}

function CommentFooter({
  comment,
  commentLikeMutation
}: {
  comment: Comment;
  commentLikeMutation: CommentLikeMutationProps;
}) {
  const liked = comment.likes.length > 0;

  return (
    <div className="flex">
      <LikeButton
        handleMutation={commentLikeMutation}
        iconSize={20}
        liked={liked}
        data={comment}
      />
    </div>
  );
}

function CommentDetail({
  comment,
  commentLikeMutation
}: {
  comment: Comment;
  commentLikeMutation: CommentLikeMutationProps;
}) {
  return (
    <div className="embla__slide-comment_details flex-[0_0_100%]">
      <div className="flex flex-col h-8 w-ssm">
        <VerticalLine />
      </div>

      <UserDetailsWrap>
        <Link href={`/${comment?.author?.username}`}>
          <ProfileImg profileImgUrl={comment?.author?.profileImgUrl!} />
        </Link>

        <Names data={comment} />
      </UserDetailsWrap>

      <Content
        text={comment.content}
        mediaType={comment.commentMediaType}
        mediaUrl={comment.commentMediaUrl}
      />

      <DateData date={comment.createdAt} />

      <CommentFooter
        comment={comment}
        commentLikeMutation={commentLikeMutation}
      />
    </div>
  );
}

function PostUserDetails({
  isUserMe,
  data,
  handleMutation
}: {
  isUserMe: boolean;
  data: Post | NotificationPost;
  handleMutation: FollowMutationProps;
}) {
  return (
    <UserDetailsWrap>
      <Names data={data} />

      <FollowButton
        isUserMe={isUserMe}
        data={data}
        handleMutation={handleMutation}
      />
    </UserDetailsWrap>
  );
}

function VerticalLine() {
  return <div className="flex-1 w-[0.2px] bg-faint self-center"></div>;
}

function PostDetailContent({
  isUserMe,
  data,
  isPending,
  postLikeMutation,
  repostMutation,
  bookmarkMutation,
  followMutation
}: {
  isUserMe: boolean;
  data: Post | NotificationPost;
  isPending: boolean;
  postLikeMutation: PostLikeMutationProps;
  repostMutation: RepostMutationProps;
  bookmarkMutation: BookmarkMutationProps;
  followMutation: FollowMutationProps;
}) {
  return (
    <>
      <div className="pt-4 max-h-fit embla__slide-comment_details flex-[0_0_auto]">
        {!isPending && (
          <>
            <PostDetailsHeader />

            <div className="flex gap-x-2 pt-6">
              <div className="flex flex-col">
                <Link href={`/${data?.author?.username}`}>
                  <ProfileImg profileImgUrl={data?.author?.profileImgUrl!} />
                </Link>
                <VerticalLine />
              </div>

              <div className="flex flex-col flex-1">
                <PostUserDetails
                  isUserMe={isUserMe}
                  data={data}
                  handleMutation={followMutation}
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
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}

export function CommentDetailContent({ commentId }: { commentId: string }) {
  useLockScroll();
  const userObj = useContext(AuthContext);
  if (!userObj) return;
  const user = userObj.user;

  const [emblaRef] = useEmblaCarousel({
    axis: "y",
    dragFree: true,
    startIndex: 1
  });

  const { data } = queryComment(commentId);

  const postId = data?.postId!;

  const { data: post } = queryPost(postId);

  const postLikeMutation = usePostLikeMutation({ profileId: "" });
  const repostMutation = useRepostMutation({ profileId: "" });
  const bookmarkMutation = useBookmarkMutation();
  const followMutation = useFollowMutation({});
  const commentLikeMutation = useCommentLikeMutation({ postId });

  const isUserMe = post?.author?.username === user?.username;

  useEffect(() => {
    queryKeys.currentPost = [postId];
    queryKeys.currentComment = ["comment", commentId];
  }, [postId, commentId]);

  if (!data) return <CommentSkeleton />;

  return (
    <div
      ref={emblaRef}
      className="embla__viewport-comment_details  max-w-tablet m-auto"
    >
      <div className="embla__container-comment_details ">
        {post && (
          <PostDetailContent
            isUserMe={isUserMe}
            key="post-detail-content"
            data={post}
            isPending={!post}
            postLikeMutation={postLikeMutation}
            repostMutation={repostMutation}
            bookmarkMutation={bookmarkMutation}
            followMutation={followMutation}
          />
        )}

        <CommentDetail
          key="comment-detail-content"
          comment={data}
          commentLikeMutation={commentLikeMutation}
        />
      </div>
    </div>
  );
}
//
