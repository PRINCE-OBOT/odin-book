"use client";

import useEmblaCarousel from "embla-carousel-react";
import { useEffect, useState } from "react";
import { ButtonCarousel } from "../components/Ui";
import { PostsCarousel } from "../components/PostsCarousel";
import { obj, obj2 } from "../page";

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
    <div className="flex flex-col gap-y-2">
      <div className="grid grid-cols-[max-content_1fr_max-content] items-center flex-1">
        <div className="px-4 py-2">Return</div>
        <div className="p-2">
          <div>Prince Obot</div>
          <div className="text-faint">20 posts</div>
        </div>
        <div className="">Search</div>
      </div>
      <div>
        <div className="relative min-h-[180px] bg-amber-300">
          <div className="absolute bottom-0 translate-y-[50%] left-3 h-[130px] w-[130px] rounded-full bg-white"></div>
          <button className="absolute bg-amber-900 bottom-[-50px] right-4 py-2 px-4 rounded-3xl">
            Edit Profile
          </button>
        </div>

        <div className="pt-[85px] flex flex-col gap-y-3">
          <div>
            <h2 className="font-bold text-2xl">Prince Obot</h2>
            <div className="text-faint">@prince_obot</div>
          </div>
          <div>Full Stack Software Developer - The Odin</div>
          <div className="text-faint">Join May 2024</div>
          <div className="flex gap-x-6">
            <div className="flex gap-x-2">
              <div>109</div>
              <div className="text-faint">Following</div>
            </div>
            <div className="flex gap-x-2">
              <div>109</div>
              <div className="text-faint">Followers</div>
            </div>
          </div>
        </div>
      </div>
      <div className="flex gap-x-8">
        <ButtonCarousel
          text="Posts"
          tab={0}
          activeTab={activeTab}
          emblaApi={emblaApi}
        />
        <ButtonCarousel
          text="Replies"
          tab={1}
          activeTab={activeTab}
          emblaApi={emblaApi}
        />
        <ButtonCarousel
          text="Reposts"
          tab={2}
          activeTab={activeTab}
          emblaApi={emblaApi}
        />
      </div>

      <PostsCarousel postCategory={[[obj, obj2]]} emblaRef={emblaRef} />
    </div>
  );
}
