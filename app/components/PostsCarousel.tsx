"use client";

import useEmblaCarousel from "embla-carousel-react";
import React, { useEffect, useState } from "react";
import { ButtonHomeCarousel, Period, ProfileImg } from "./Ui";
import { Post } from "../utils/type";
import { Bookmark, Heart, MessageCircle, Repeat2 } from "lucide-react";

interface PostsCarouselProps {
  forYouPosts: Post[];
  followingPosts: Post[];
}

interface PostCardProps {
  post: Post;
}

interface PostActionButtonProps {
  children: React.ReactNode;
}

function PostActionButton({ children }: PostActionButtonProps) {
  return <button className="flex items-center gap-x-1">{children}</button>;
}

function PostCard({ post }: PostCardProps) {
  return (
    <div className="flex flex-1 gap-x-2 p-2">
      <ProfileImg profileImgUrl={post.author.profileImgUrl} />

      {/* 
      `max-w-fit` allow the container to shrink extremely, thus enabling it content to have the ellipsis, 
      unlike self-start, that does not assure the container it can be shrink lower than it content size
      */}
      <div className="flex-1 flex flex-col max-w-[400px] gap-y-2">
        <div className="flex gap-x-2 text-gray-400 max-w-fit ">
          <div className="flex-1 text-white font-bold overflow-x-hidden text-ellipsis text-nowrap">
            {post.author.name}
          </div>
          <div className="flex-1 overflow-x-hidden text-ellipsis text-nowrap">
            @{post.author.username}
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

        <div className="flex justify-between lg:max-w-[500px]">
          <PostActionButton>
            <MessageCircle size={17} />
            <div>{post._count.comments}</div>
          </PostActionButton>

          <PostActionButton>
            <Repeat2 size={17} />
            <div>{post._count.reposts}</div>
          </PostActionButton>

          <PostActionButton>
            <Heart size={17} />
            <div>{post._count.likes}</div>
          </PostActionButton>

          <PostActionButton>
            <Bookmark size={17} />
            <div>{post._count.bookmarks}</div>
          </PostActionButton>
        </div>
      </div>
    </div>
  );
}

interface PostListProps {
  posts: Post[];
}

function PostList({ posts }: PostListProps) {
  return (
    <div className="flex-1 flex flex-col gap-y-4">
      {posts.map((post, index) => (
        <PostCard key={index} post={post} />
      ))}
    </div>
  );
}

export function PostsCarousel({
  forYouPosts,
  followingPosts
}: PostsCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: false });
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => {
      setActiveTab(emblaApi.selectedScrollSnap());
    };

    emblaApi.on("select", onSelect);

    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  return (
    <div>
      <div className="flex gap-x-8">
        <ButtonHomeCarousel
          text="For you"
          tab={0}
          activeTab={activeTab}
          emblaApi={emblaApi}
        />
        <ButtonHomeCarousel
          text="Following"
          tab={1}
          activeTab={activeTab}
          emblaApi={emblaApi}
        />
      </div>

      <div className="py-4">
        <div className="embla__viewport" ref={emblaRef}>
          <div className="embla__container">
            <div className="embla__slide">
              <PostList posts={forYouPosts} />
            </div>
            <div className="embla__slide">
              <PostList posts={followingPosts} />
            </div>
            <div className="embla__slide">Slide 3</div>
          </div>
        </div>
      </div>
    </div>
  );
}
