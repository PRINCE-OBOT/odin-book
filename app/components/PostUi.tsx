import { AnimatePresence, motion } from "motion/react";

import {
  Bookmark,
  Heart,
  MessageCircle,
  Repeat2,
  X,
  type LucideIcon
} from "lucide-react";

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
      <PostActionButton onClick={() => postLikeMutation.mutate()}>
        <MessageCircle size={iconSize} />
        <div>{post._count.comments}</div>
      </PostActionButton>

      <PostActionButton onClick={() => repostMutation.mutate()}>
        <Repeat2
          size={iconSize}
          className={`${reposted ? "stroke-repost" : "fill-transparent"}`}
        />
        <AnimateCountWrap boolean={reposted} style="text-repost">
          <AnimateCount count={post._count.reposts} boolean={reposted} />
        </AnimateCountWrap>
      </PostActionButton>

      <PostActionButton onClick={() => postLikeMutation.mutate()}>
        <AnimateHeartSpring boolean={liked}>
          <Heart
            size={iconSize}
            className={`${liked ? "fill-like stroke-like" : "fill-transparent"}`}
          />
        </AnimateHeartSpring>

        <AnimateCountWrap boolean={liked} style="text-like">
          <AnimateCount count={post._count.likes} boolean={liked} />
        </AnimateCountWrap>
      </PostActionButton>

      <PostActionButton onClick={() => bookmarkMutation.mutate()}>
        <Bookmark
          size={iconSize}
          className={`${bookmarked ? "stroke-pri fill-pri" : "fill-none"}`}
        />
        <AnimateCountWrap boolean={bookmarked} style="text-pri">
          <AnimateCount count={post._count.bookmarks} boolean={bookmarked} />
        </AnimateCountWrap>
      </PostActionButton>
    </div>
  );
}
