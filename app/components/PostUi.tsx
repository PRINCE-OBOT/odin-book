import { Bookmark, Heart, MessageCircle, Repeat2 } from "lucide-react";
import {
  AnimateCount,
  AnimateCountWrap,
  AnimateHeartSpring,
  PostActionButton
} from "./Ui";
import Link from "next/link";

export function LikeButton({ handleMutation, iconSize, liked, data }) {
  return (
    <PostActionButton onClick={() => handleMutation.mutate(data.id)}>
      <AnimateHeartSpring boolean={liked}>
        <Heart
          size={iconSize}
          className={`${liked ? "fill-like stroke-like" : "fill-transparent"}`}
        />
      </AnimateHeartSpring>

      <AnimateCountWrap boolean={liked} style="text-like">
        <AnimateCount count={data._count.likes} boolean={liked} />
      </AnimateCountWrap>
    </PostActionButton>
  );
}

function RepostButton({ handleMutation, iconSize, reposted, data }) {
  return (
    <PostActionButton onClick={() => handleMutation.mutate()}>
      <Repeat2
        size={iconSize}
        className={`${reposted ? "stroke-repost" : "fill-transparent"}`}
      />
      <AnimateCountWrap boolean={reposted} style="text-repost">
        <AnimateCount count={data._count.reposts} boolean={reposted} />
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
      <PostActionButton>
        <MessageCircle size={iconSize} />
        <div>{data._count.comments}</div>
      </PostActionButton>
    </Link>
  );
}

function BookmarkButton({ handleMutation, iconSize, bookmarked, data }) {
  return (
    <PostActionButton onClick={() => handleMutation.mutate()}>
      <Bookmark
        size={iconSize}
        className={`${bookmarked ? "stroke-pri fill-pri" : "fill-none"}`}
      />
      <AnimateCountWrap boolean={bookmarked} style="text-pri">
        <AnimateCount count={data._count.bookmarks} boolean={bookmarked} />
      </AnimateCountWrap>
    </PostActionButton>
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
    <div className="flex justify-between lg:max-w-125">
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

export function DetailsWrap({ children }) {
  return <div className="pt-4 max-w-mobile m-auto">{children}</div>;
}

export function UserDetailsWrap({ children }) {
  return <div className="flex gap-x-2 items-center">{children}</div>;
}

export function Names({ data }) {
  return (
    <div className="flex-1">
      <div>{data?.author?.name}</div>
      <div className="text-faint">{data?.author?.username}</div>
    </div>
  );
}

export function Content({ text, imgUrl }) {
  return (
    <>
      <div className="whitespace-pre-wrap text-md">{text}</div>

      {imgUrl && (
        <img
          className="flex-1 max-w-[480px] max-h-[460px] lg:max-w-[700px] lg:max-h-[360px] object-cover rounded-lg"
          src={imgUrl}
          alt=""
        />
      )}
    </>
  );
}
