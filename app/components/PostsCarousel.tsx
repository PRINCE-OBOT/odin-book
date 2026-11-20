"use client";

import { Period, ProfileImg } from "./Ui";
import type { Post, PostsCarouselProps } from "../utils/type";
import Link from "next/link";
import { usePostLikeMutation } from "../query-mutations/post-like-mutation";
import { useRepostMutation } from "../query-mutations/repost-mutation";
import { useEffect, useState } from "react";
import { useBookmarkMutation } from "../query-mutations/bookmark-mutation";
import { Content, PostCardFooter } from "./PostUi";
import { usePathname, useRouter } from "next/navigation";
import { socket } from "../lib/socket-io-client";
import { queryKeys, TimeAgoFormatter } from "../utils/helper";
import TimeAgo from "react-timeago";

interface PostCardProps {
  post: Post;
  profileId: string;
  page?: "forYou" | "following";
}

function PostCardHeader({ post }) {
  {
    /* 
      `max-w-fit` allow the container to shrink extremely, thus enabling it content to have the ellipsis, 
      unlike self-start, that does not assure the container it can be shrink lower than it content size
      */
  }
  return (
    <div className="flex gap-x-2 text-gray-400 ">
      <div className="text-black font-bold overflow-x-hidden text-ellipsis text-nowrap">
        {post?.author?.name}
      </div>
      <div className="overflow-x-hidden text-ellipsis text-nowrap">
        {post?.author?.username}
      </div>
      <Period />
      <div className="text-nowrap">
        <TimeAgo date={post.createdAt} formatter={TimeAgoFormatter} />
      </div>
    </div>
  );
}

function PostCardMain({ post }) {
  return (
    <Link href={`/posts/${post.id}`}>
      <PostCardHeader post={post} />

      <Content
        text={post.caption}
        mediaUrl={post.mediaUrl}
        mediaType={post.mediaType}
      />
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

export function PostCard({ post, profileId }: PostCardProps) {
  const router = useRouter();

  const postLikeMutation = usePostLikeMutation({ profileId });
  const repostMutation = useRepostMutation({ profileId });
  const bookmarkMutation = useBookmarkMutation({ profileId });

  useEffect(() => {
    if (postLikeMutation.isSuccess) {
      socket.emit("unseen-notification-count", {
        profileId: post?.authorId,
        action: "increment"
      });

      postLikeMutation.reset();
    }
  }, [postLikeMutation.isSuccess]);

  if (!post) return;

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

function PostList({ category, setIsPending, profileId }: PostListProps) {
  const { isPending, data } = category.query({ profileId });

  useEffect(() => {
    setIsPending(isPending);
  }, [isPending]);

  return (
    <div className="flex-1 flex flex-col gap-y-4">
      {data?.map((post) => (
        <PostCard key={post.id} post={post} profileId={profileId} />
      ))}
    </div>
  );
}

function PostListManager({ category, index, activeTab, profileId, pathname }) {
  const [isPending, setIsPending] = useState(true);

  const path = usePathname();

  if (!isPending && activeTab === index && pathname === path) {
    queryKeys.currentPosts = category.queryKey;
  }

  return (
    <>
      {activeTab === index ? (
        <>
          {isPending && <div>Skeleton</div>}
          <PostList
            category={category}
            setIsPending={setIsPending}
            profileId={profileId}
          />
        </>
      ) : !isPending ? (
        <PostList
          category={category}
          setIsPending={setIsPending}
          profileId={profileId}
        />
      ) : (
        <div>Skeleton</div>
      )}
    </>
  );
}

export function PostsCarousel({
  profileId,
  postCategory,
  activeTab,
  pathname,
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
                  profileId={profileId}
                  category={category}
                  activeTab={activeTab}
                  index={index}
                  pathname={pathname}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
