"use client";

import { useSearchParams } from "next/navigation";
import { queryComment, queryPost } from "../hooks-server";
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
import { useCommentLikeMutation } from "../query-mutations/comment-like-mutation";
import { useLockScroll } from "../hooks";
import { AuthContext, queryKeys } from "../utils/helper";
import { usePostLikeMutation } from "../query-mutations/post-like-mutation";
import { useRepostMutation } from "../query-mutations/repost-mutation";
import { useBookmarkMutation } from "../query-mutations/bookmark-mutation";
import { useFollowMutation } from "../query-mutations/follow-mutation";
import useEmblaCarousel from "embla-carousel-react";
import { User } from "lucide-react";
import { useContext } from "react";
import Link from "next/link";
import { CommentSkeleton } from "./Skeleton";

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
    <div className="embla__slide-comment_details flex-[0_0_100%]">
      <div className="flex flex-col h-8 w-ssm">
        <VerticalLine />
      </div>

      <UserDetailsWrap>
        <Link href={`/${comment?.author?.username}`}>
          <ProfileImg profileImgUrl={comment?.author?.profileImgUrl} />
        </Link>

        <Names data={comment} />
      </UserDetailsWrap>

      <Content
        text={comment.content}
        mediaType={comment.mediaType}
        mediaUrl={comment.mediaUrl}
      />

      <DateData date={comment.createdAt} />

      <CommentFooter
        comment={comment}
        commentLikeMutation={commentLikeMutation}
      />
    </div>
  );
}

function PostUserDetails({ isUserMe, data, handleMutation }) {
  const followQueryKeys = { postsQueryKey: queryKeys.previousPosts };

  return (
    <UserDetailsWrap>
      <Names data={data} />

      <FollowButton
        isUserMe={isUserMe}
        data={data}
        handleMutation={handleMutation}
        queryKeys={followQueryKeys}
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
                  <ProfileImg profileImgUrl={data?.author?.profileImgUrl} />
                </Link>
                <VerticalLine />
              </div>

              <div className="flex flex-col flex-1">
                <PostUserDetails
                  isUserMe={isUserMe}
                  data={data}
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
  const { user } = useContext(AuthContext);

  const [emblaRef] = useEmblaCarousel({
    axis: "y",
    dragFree: true,
    startIndex: 1
  });

  const { data } = queryComment(commentId);

  const postId = data?.postId || "postId_placeholder";

  const { data: post } = queryPost(postId);

  const postLikeMutation = usePostLikeMutation({ profileId: "" });
  const repostMutation = useRepostMutation({ profileId: "" });
  const bookmarkMutation = useBookmarkMutation({ profileId: "" });
  const followMutation = useFollowMutation({});
  const commentLikeMutation = useCommentLikeMutation({ postId });

  const isUserMe = post?.author?.username === user?.username;

  if (!data) return <CommentSkeleton />
  
  queryKeys.currentPost = [postId];

  queryKeys.currentComment = ["comment", commentId];

  return (
    <div
      ref={emblaRef}
      className="embla__viewport-comment_details  max-w-tablet m-auto"
    >
      <div className="embla__container-comment_details ">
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
