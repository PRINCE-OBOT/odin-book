"use client";

import { Period, PostActionButton, ProfileImg } from "./Ui";
import type { Post, PostsCarouselProps } from "../utils/type";
import { Bookmark, Heart, MessageCircle, Repeat2 } from "lucide-react";
import Link from "next/link";
import { usePostLikeMutation } from "../query-mutations/like-mutations";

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
  page: string;
}

function PostCard({ post, page }: PostCardProps) {
  if (!post) return;
  
  const postLikeMutation = usePostLikeMutation(post?.id, page);

  return (
    <div className="flex flex-1 gap-x-2 p-2">
      <ProfileImg profileImgUrl={post?.author?.profileImgUrl} />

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
            <Heart
              size={postActionButtonSize}
              className={`${post.likes.length > 0 ? "fill-red-500" : "fill-black"}`}
            />
            <div>{post._count.likes}</div>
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
