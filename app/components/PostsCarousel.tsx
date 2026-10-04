"use client";

import { Period, ProfileImg } from "./Ui";
import type { Post, PostsCarouselProps } from "../utils/type";
import Link from "next/link";
import { usePostLikeMutation } from "../query-mutations/post-like-mutation";
import { useRepostMutation } from "../query-mutations/repost-mutation";
import { useEffect, useState } from "react";
import { useBookmarkMutation } from "../query-mutations/bookmark-mutation";
import { Content, PostCardFooter } from "./PostUi";
import { useRouter } from "next/navigation";

interface PostCardProps {
  post: Post;
  page: "forYou" | "following";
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

function PostCardMain({ post }) {
  return (
    <Link href={`/posts/${post.id}?`}>
      <PostCardHeader post={post} />

      <Content text={post.caption} imgUrl={post.mediaUrl} />
    </Link>
  );
}

function PostCardProfile({ post, router }) {
  return (
    <>
      {post.author?.profileImgUrl ? (
        <div
          onClick={() =>
            router.push(`/${post.author?.username}?postId=${post.id}`)
          }
        >
          <ProfileImg profileImgUrl={post.author.profileImgUrl} />
        </div>
      ) : (
        ""
      )}
    </>
  );
}

function PostCard({ post }: PostCardProps) {
  const router = useRouter();

  if (!post) return;

  // Level 1
  const postLikeMutation = usePostLikeMutation(post?.id);
  const repostMutation = useRepostMutation(post?.id);
  const bookmarkMutation = useBookmarkMutation(post?.id);

  return (
    <div className="flex flex-1 gap-x-2 p-2">
      <PostCardProfile post={post} router={router} />

      <div className="flex-1 flex flex-col gap-y-2">
        <PostCardMain post={post} />

        <PostCardFooter
          post={post}
          postLikeMutation={postLikeMutation}
          repostMutation={repostMutation}
          bookmarkMutation={bookmarkMutation}
          iconSize={14}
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
  const { isPending, data } = category.query();

  useEffect(() => {
    setIsPending(isPending);
  }, [isPending]);

  return (
    <div className="flex-1 flex flex-col gap-y-4">
      {data?.map((post, index) => (
        <PostCard key={index} post={post} />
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
