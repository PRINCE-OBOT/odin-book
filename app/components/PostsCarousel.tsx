"use client";

import { Period, PostActionButton, ProfileImg } from "./Ui";
import type { Post, PostsCarouselProps } from "../utils/type";
import { Bookmark, Heart, MessageCircle, Repeat2 } from "lucide-react";
import Link from "next/link";
import { usePostLikeMutation } from "../query-mutations/like-mutation";
import { AnimatePresence, motion } from "motion/react";
import { useRepostMutation } from "../query-mutations/repost-mutation";
import { useEffect, useState } from "react";
import { useBookmarkMutation } from "../query-mutations/bookmark-mutation";

const postActionButtonSize = 14;

interface PostCardProps {
  post: Post;
  page: "forYou" | "following";
}

function AnimateCountWrap({ boolean, style, children }) {
  return (
    <div
      className={`relative flex items-center h-5 w-8 overflow-hidden ${boolean && style}`}
    >
      {children}
    </div>
  );
}

function AnimateCount({ count, boolean }: { count: number; boolean: boolean }) {
  return (
    <AnimatePresence mode="popLayout">
      <motion.span
        key={count}
        initial={{ y: boolean ? 10 : -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: boolean ? -10 : 10, opacity: 0 }}
        transition={{ duration: 0.2 }}
        className={`absolute left-0`}
      >
        {count}
      </motion.span>
    </AnimatePresence>
  );
}

function AnimateHeartSpring({ boolean, children }) {
  return (
    <motion.div
      key={boolean ? "liked" : "unliked"}
      initial={{ scale: 0.8 }}
      animate={{ scale: 1.1 }}
      whileTap={{ scale: 0.8 }}
      transition={{
        type: "spring",
        stiffness: 400,
        damping: 15,
        duration: 0.01
      }}
    >
      {children}
    </motion.div>
  );
}

function PostCardFooter({
  post,
  postLikeMutation,
  repostMutation,
  bookmarkMutation
}) {
  const liked = post.likes.length > 0;
  const reposted = post.reposts.length > 0;
  const bookmarked = post.bookmarks.length > 0;

  return (
    <div className="flex justify-between lg:max-w-125">
      <PostActionButton onClick={() => postLikeMutation.mutate()}>
        <MessageCircle size={postActionButtonSize} />
        <div>{post._count.comments}</div>
      </PostActionButton>

      <PostActionButton onClick={() => repostMutation.mutate()}>
        <Repeat2
          size={postActionButtonSize}
          className={`${reposted ? "stroke-repost" : "fill-transparent"}`}
        />
        <AnimateCountWrap boolean={reposted} style="text-repost">
          <AnimateCount count={post._count.reposts} boolean={reposted} />
        </AnimateCountWrap>
      </PostActionButton>

      <PostActionButton onClick={() => postLikeMutation.mutate()}>
        <AnimateHeartSpring boolean={liked}>
          <Heart
            size={postActionButtonSize}
            className={`${liked ? "fill-like stroke-like" : "fill-transparent"}`}
          />
        </AnimateHeartSpring>

        <AnimateCountWrap boolean={liked} style="text-like">
          <AnimateCount count={post._count.likes} boolean={liked} />
        </AnimateCountWrap>
      </PostActionButton>

      <PostActionButton onClick={() => bookmarkMutation.mutate()}>
        <Bookmark
          size={postActionButtonSize}
          className={`${bookmarked ? "stroke-pri fill-pri" : "fill-none"}`}
        />
        <AnimateCountWrap boolean={bookmarked} style="text-pri">
          <AnimateCount count={post._count.bookmarks} boolean={bookmarked} />
        </AnimateCountWrap>
      </PostActionButton>
    </div>
  );
}

function PostCardHeader({ post }) {
  {
    /* 
      `max-w-fit` allow the container to shrink extremely, thus enabling it content to have the ellipsis, 
      unlike self-start, that does not assure the container it can be shrink lower than it content size
      */
  }
  return (
    <div className="flex gap-x-2 text-gray-400 max-w-fit ">
      <div className="flex-1 text-white font-bold overflow-x-hidden text-ellipsis text-nowrap">
        {post?.author?.name}
      </div>
      <div className="flex-1 overflow-x-hidden text-ellipsis text-nowrap">
        {post?.author?.username}
      </div>
      <Period />
      <div className="text-nowrap">{post.createdAt.getMonth()} Aug</div>
    </div>
  );
}

function PostCardMain({ post, page }) {
  return (
    <Link href={`/posts/${post.id}?previousPage=${page}`}>
      <PostCardHeader post={post} page={page} />

      <div className="whitespace-pre-wrap text-sm">{post.caption}</div>

      <img
        className="flex-1 max-w-[400px] max-h-[460px] lg:max-w-[700px] lg:max-h-[360px] object-cover rounded-lg"
        src={`${post.mediaUrl}`}
        alt=""
      />
    </Link>
  );
}

function PostCardProfile({ post }) {
  return (
    <>
      {post.author?.profileImgUrl ? (
        <ProfileImg profileImgUrl={post.author.profileImgUrl} />
      ) : (
        ""
      )}
    </>
  );
}

function PostCard({ post, page }: PostCardProps) {
  if (!post) return;

  const postLikeMutation = usePostLikeMutation(post?.id, page);
  const repostMutation = useRepostMutation(post?.id, page);
  const bookmarkMutation = useBookmarkMutation(post?.id, page);

  return (
    <div className="flex flex-1 gap-x-2 p-2">
      <PostCardProfile post={post} />

      <div className="flex-1 flex flex-col gap-y-2">
        <PostCardMain post={post} page={page} />

        <PostCardFooter
          post={post}
          postLikeMutation={postLikeMutation}
          repostMutation={repostMutation}
          bookmarkMutation={bookmarkMutation}
        />
      </div>
    </div>
  );
}

interface PostListProps {
  category: { page: string; fn: () => { data: {} } };
}

function PostList({ category, setIsPending }: PostListProps) {
  // uncomment the below function to allow them make query to get their respective posts data
  const { isPending, data } = category.fn();

  useEffect(() => {
    setIsPending(isPending);
  }, [isPending]);

  return (
    <div className="flex-1 flex flex-col gap-y-4">
      {data?.map((post, index) => (
        <PostCard key={index} post={post} page={category.page} />
      ))}
    </div>
  );
}

function PostListManager({ category, index, activeTab }) {
  const [isPending, setIsPending] = useState(true);

  return (
    <>
      {activeTab === index ? (
        <>
          {isPending && <div>Skeleton</div>}
          <PostList category={category} setIsPending={setIsPending} />
        </>
      ) : !isPending ? (
        <PostList category={category} setIsPending={setIsPending} />
      ) : (
        <div>Skeleton</div>
      )}
    </>
  );
}

export function PostsCarousel({
  postCategory,
  activeTab,
  emblaRef
}: PostsCarouselProps) {
  return (
    <div className="flex-1">
      <div className="py-2">
        <div className="embla__viewport" ref={emblaRef}>
          <div className="embla__container">
            {postCategory.map((category, index) => (
              <div className="embla__slide" key={index}>
                <PostListManager
                  category={category}
                  activeTab={activeTab}
                  index={index}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
