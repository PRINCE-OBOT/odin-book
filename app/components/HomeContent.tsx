"use client";

import useEmblaCarousel from "embla-carousel-react";
import { useEffect, useState } from "react";
import { PostsCarouselProps } from "../utils/type";
import { PostsCarousel } from "./PostsCarousel";
import { XLogo } from "./SvgIcon";
import { ButtonHomeCarousel, ProfileImg } from "./Ui";
import { motion, AnimatePresence } from "motion/react";
import {
  Bell,
  Bookmark,
  Heart,
  Home,
  MessageCircle,
  Repeat2,
  Search
} from "lucide-react";

const postActionButtonSize = 30;

export function HomeContent({
  forYouPosts,
  followingPosts
}: PostsCarouselProps) {
  const [show, setShow] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: false });
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      // Show only when scrolled down more than 200px AND scrolling down
      if (currentScrollY > 200 && currentScrollY > lastScrollY) {
        setShow(true);
      } else if (currentScrollY < lastScrollY) {
        // Hide when scrolling up
        setShow(false);
      }

      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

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
    <div className="flex flex-col h-dvh bg-background max-w-[450px] ">
      <AnimatePresence>
        {!show && (
          <motion.header
            initial={{ y: "-100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "-100%", opacity: 0 }}
            transition={{
              bounce: 0.1
            }}
            className="flex flex-col fixed top-0 left-0 right-0 z-2 border-gray-200 px-4 py-3 text-white bg-black"
          >
            <div className="flex justify-between p-2 gap-y-6 ">
              <ProfileImg profileImgUrl="/hero_page_image.jpg" />
              <XLogo dim="flex-profile" />
              <div className="flex-profile min-h-ssm rounded-full"></div>
            </div>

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
          </motion.header>
        )}
      </AnimatePresence>

      <main className="flex-1 py-4">
        <PostsCarousel
          forYouPosts={forYouPosts}
          followingPosts={followingPosts}
          emblaRef={emblaRef}
        />
      </main>

      <AnimatePresence>
        {!show && (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className="origin-bottom-right rounded-full bg-pri fixed bottom-18 right-6 flex justify-center items-center text-5xl w-[70px] h-[70px]"
          >
            +
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!show && (
          <motion.div
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            className="fixed bottom-0 left-0 right-0 border-gray-200 px-4 py-3 flex justify-between text-white bg-black-trans backdrop-blur-3xl"
          >
            <Home size={postActionButtonSize} />
            <Search size={postActionButtonSize} />
            <Bell size={postActionButtonSize} />
            <MessageCircle size={postActionButtonSize} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
