"use client";

import useEmblaCarousel from "embla-carousel-react";
import { useEffect, useState } from "react";
import { ButtonCarousel } from "../components/Ui";
import { PostsCarousel } from "../components/PostsCarousel";
import {
  ArrowLeft,
  Heart,
  MessageCircle,
  PenLine,
  Repeat2,
  Search
} from "lucide-react";
import Link from "next/link";
import { useForYouPosts, usePosts } from "../hooks-server";

const buttonCarouselData = [
  {
    text: "Post",
    Icon: PenLine
  },
  {
    text: "Replies",
    Icon: MessageCircle
  },
  {
    text: "Reposts",
    Icon: Repeat2
  },
  {
    text: "Likes",
    Icon: Heart
  }
];

interface FollowProps {
  count: number;
  text: string;
}

function Follow({ count, text }: FollowProps) {
  return (
    <div className="flex gap-x-2">
      <div className=" font-bold">{count}</div>
      <div className="text-faint">{text}</div>
    </div>
  );
}

export default function Profile() {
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
    <div className="flex flex-col gap-y-3">
      <div className="pt-2 grid grid-cols-[max-content_1fr_max-content] items-center flex-1">
        <div className="pl-4 pr-8">
          <ArrowLeft />
        </div>
        <div>
          <div>John Bull</div>
          <div className="text-faint">20 posts</div>
        </div>
        <div className="pr-2">
          <Search />
        </div>
      </div>
      <div>
        <div className="relative h-[100px] bg-pri">
          <img
            src="/hero_page_image.jpg"
            alt=""
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-black/20"></div>

          <div className="absolute bottom-0 translate-y-[80%] left-3 h-[130px] w-[130px] rounded-full bg-white">
            <img
              src="/shoe_belt_trouser.jpg"
              alt=""
              className="h-full w-full object-cover rounded-full"
            />
          </div>

          <Link
            href="/edit-profile"
            className="absolute bg-gray-800 border-faint border-1 bottom-[-50px] right-4 py-1 px-3 font-bold rounded-3xl text-sm"
          >
            Edit Profile
          </Link>
        </div>

        <div className="pt-[125px] p-3 flex flex-col gap-y-3">
          <div>
            <h2 className="font-bold text-2xl">John Bull</h2>
            <div className="text-faint">@john_bull</div>
          </div>

          <div>Fashion 🤖</div>
          <div className="text-faint">Join May 2024</div>
          <div className="flex gap-x-6">
            <Follow count={109} text="Following" />
            <Follow count={109} text="Followers" />
          </div>
        </div>
      </div>

      <div className="flex gap-x-8 overflow-x-auto">
        {buttonCarouselData.map(({ text, Icon }, index) => (
          <ButtonCarousel
            text={text}
            tab={index}
            Icon={Icon}
            activeTab={activeTab}
            emblaApi={emblaApi}
            key={index}
          />
        ))}
      </div>

      <PostsCarousel
        activeTab={activeTab}
        postCategory={[
          { fn: useForYouPosts, page: "my-posts" },
          // the below page: value will be update their own page, like replies, reposts, likes
          { fn: useForYouPosts, page: "my-posts" },
          { fn: useForYouPosts, page: "my-posts" },
          { fn: useForYouPosts, page: "my-posts" }
        ]}
        emblaRef={emblaRef}
      />
    </div>
  );
}
