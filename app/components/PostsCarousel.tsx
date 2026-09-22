"use client";

import { Period, PostActionButton, ProfileImg } from "./Ui";
import type { Post, PostsCarouselProps } from "../utils/type";
import { Bookmark, Heart, MessageCircle, Repeat2 } from "lucide-react";
import Link from "next/link";
import { usePostLikeMutation } from "../query-mutations/like-mutations";
import { AnimatePresence, motion } from "motion/react";

const postActionButtonSize = 14;

export interface PostProps {
  id: string;
  author: {
    profileImgUrl: string;
    username: string;
    name: string;
  };
  createdAt: Date;
  caption: string;
  mediaUrl: string | null;
  _count: {
    comments: number;
    reposts: number;
    likes: number;
    bookmarks: number;
  };
}

interface PostCardProps {
  post: Post;
  page: "forYou" | "following";
}

function PostCard({ post, page }: PostCardProps) {
  if (!post) return;

  const postLikeMutation = usePostLikeMutation(post?.id, page);

  const liked = post.likes.length > 0;
  return (
    <div className="flex flex-1 gap-x-2 p-2">
      {post.author?.profileImgUrl ? (
        <ProfileImg profileImgUrl={post.author.profileImgUrl} />
      ) : (
        ""
      )}

      {/* 
      `max-w-fit` allow the container to shrink extremely, thus enabling it content to have the ellipsis, 
      unlike self-start, that does not assure the container it can be shrink lower than it content size
      */}
      <div className="flex-1 flex flex-col gap-y-2">
        <Link href={`/posts/${post.id}?previousPage=${page}`}>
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

          <div className="whitespace-pre-wrap text-sm">{post.caption}</div>

          <img
            className="flex-1 max-w-[400px] max-h-[460px] lg:max-w-[700px] lg:max-h-[360px] object-cover rounded-lg"
            src={`${post.mediaUrl}`}
            alt=""
          />
        </Link>

        <div className="flex justify-between lg:max-w-[500px]">
          <PostActionButton>
            <MessageCircle size={postActionButtonSize} />
            <div>{post._count.comments}</div>
          </PostActionButton>

          <PostActionButton>
            <Repeat2 size={postActionButtonSize} />
            <div>{post._count.reposts}</div>
          </PostActionButton>

          <PostActionButton onClick={() => postLikeMutation.mutate()}>
            <motion.div
              key={liked ? "liked" : "unliked"} // key is important to retrigger
              initial={{ scale: 0.8 }}
              animate={{ scale: 1.1 }}
              whileTap={{ scale: 0.8 }}
              transition={{
                type: "spring",
                stiffness: 500,
                damping: 15,
                duration: 0.01
              }}
            >
              <Heart
                size={postActionButtonSize}
                className={`${liked ? "fill-like stroke-like" : "fill-transparent"}`}
              />
            </motion.div>
            <div className="relative h-5 w-8 overflow-hidden">
              <AnimatePresence mode="popLayout">
                <motion.span
                  key={post._count.likes}
                  initial={{ y: liked ? 10 : -10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: liked ? -10 : 10, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`absolute left-0 ${liked && "text-like"}`}
                >
                  {post._count.likes}
                </motion.span>
              </AnimatePresence>
            </div>
          </PostActionButton>

          <PostActionButton>
            <Bookmark size={postActionButtonSize} />
            <div>{post._count.bookmarks}</div>
          </PostActionButton>
        </div>
      </div>
    </div>
  );
}

interface PostListProps {
  category: { page: string; fn: () => { data: {} } };
}

function PostList({ category }: PostListProps) {
  // uncomment the below function to allow them make query to get their respective posts data
  const { data } = category.fn();

  return (
    <div className="flex-1 flex flex-col gap-y-4">
      {data?.map((post, index) => (
        <PostCard key={index} post={post} page={category.page} />
      ))}
    </div>
  );
}

export function PostsCarousel({ postCategory, emblaRef }: PostsCarouselProps) {
  return (
    <div className="flex-1">
      <div className="py-2">
        <div className="embla__viewport" ref={emblaRef}>
          <div className="embla__container">
            {postCategory.map((category, key) => (
              <div className="embla__slide" key={key}>
                <PostList category={category} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
