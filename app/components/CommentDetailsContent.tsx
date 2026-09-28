"use client";

import { useSearchParams } from "next/navigation";
import { useCommentPlaceholder, usePost } from "../hooks-server";
import {
  Content,
  FollowButton,
  LikeButton,
  Names,
  PostCardFooter,
  PostDetailsHeader,
  UserDetailsWrap
} from "./PostUi";
import { Period, ProfileImg } from "./Ui";
import { useCommentPlaceholderLikeMutation } from "../query-mutations/comment-like-mutation";
import { useLockScroll } from "../hooks";
import { queryKeys } from "../utils/helper";
import { usePostLikeMutation } from "../query-mutations/post-like-mutation";
import { useRepostMutation } from "../query-mutations/repost-mutation";
import { useBookmarkMutation } from "../query-mutations/bookmark-mutation";
import { useFollowMutation } from "../query-mutations/follow-mutation";
import useEmblaCarousel from "embla-carousel-react";

function DateData({ date }) {
  return (
    <span className="text-faint">
      <span>4:35</span>
      <Period />
      <span>17 Sept 5</span>
    </span>
  );
}

function CommentFooter({ comment, commentLikeMutation }) {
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

function CommentDetail({ comment, commentLikeMutation }) {
  return (
    <div className="max-w-mobile embla__slide-comment_details">
      <div className="flex flex-col h-8 w-ssm">
        <VerticalLine />
      </div>

      <UserDetailsWrap>
        <ProfileImg profileImgUrl={comment?.author?.profileImgUrl} />

        <Names data={comment} />
      </UserDetailsWrap>

      <Content text={comment.content} />

      <DateData date={comment.createdAt} />

      <CommentFooter
        comment={comment}
        commentLikeMutation={commentLikeMutation}
      />
    </div>
  );
}

function PostUserDetails({ data, handleMutation }) {
  return (
    <UserDetailsWrap>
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

function VerticalLine() {
  return <div className="flex-1 w-[0.2px] bg-faint self-center"></div>;
}

function PostDetailContent({
  data,
  isPending,
  postLikeMutation,
  repostMutation,
  bookmarkMutation,
  followMutation
}) {
  return (
    <>
      <div className="pt-4 max-h-fit max-w-mobile m-auto embla__slide-comment_details">
        {!isPending && (
          <>
            <PostDetailsHeader />

            <div className="flex gap-x-2 pt-6">
              <div className="flex flex-col">
                <ProfileImg profileImgUrl={data?.author?.profileImgUrl} />
                <VerticalLine />
              </div>

              <div className="flex flex-col flex-1">
                <PostUserDetails data={data} handleMutation={followMutation} />

                <Content text={data.caption} imgUrl={data.mediaUrl} />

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

  const [emblaRef] = useEmblaCarousel({
    axis: "y",
    dragFree: true,
    startIndex: 1
  });

  const commentPlaceholder = useCommentPlaceholder(commentId);

  const postId = commentPlaceholder?.data?.postId as string;

  const postLikeMutation = usePostLikeMutation(postId);
  const repostMutation = useRepostMutation(postId);
  const bookmarkMutation = useBookmarkMutation(postId);
  const followMutation = useFollowMutation(postId);
  const commentLikeMutation = useCommentPlaceholderLikeMutation();

  const { data, isPending } = usePost(postId);

  const comment = data?.comments?.find((comment) => comment.id === commentId);

  if (!commentPlaceholder.data && !comment) return;

  return (
    <div ref={emblaRef} className="embla__viewport-comment_details">
      <div className="embla__container-comment_details">
        <PostDetailContent
          key="post-detail-content"
          data={data}
          isPending={isPending}
          postLikeMutation={postLikeMutation}
          repostMutation={repostMutation}
          bookmarkMutation={bookmarkMutation}
          followMutation={followMutation}
        />

        <CommentDetail
          key="comment-detail-content"
          comment={commentPlaceholder.data || comment}
          commentLikeMutation={commentLikeMutation}
        />
      </div>
    </div>
  );
}
