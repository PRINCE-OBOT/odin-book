import { useQuery } from "@tanstack/react-query";
import { postKeys } from "@/app/utils/helper";

import useEmblaCarousel from "embla-carousel-react";
import { useEffect, useState } from "react";
import { getFollowingPosts, getPosts } from "./lib/actions/post";
import { getFollowings } from "./lib/actions/follow";

export function useScroll() {
  const [lastScrollY, setLastScrollY] = useState(0);
  const [show, setShow] = useState(true);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY > lastScrollY) {
        setShow(false);
      } else if (currentScrollY < lastScrollY) {
        setShow(true);
      }

      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  return { show };
}

export function useEmbla() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: false });
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi?.scrollTo(activeTab, true);

    const onSelect = () => {
      setActiveTab(emblaApi.selectedScrollSnap());
    };

    emblaApi.on("select", onSelect);

    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  return { activeTab, emblaApi, emblaRef };
}

export function useForYouPosts() {
  return useQuery({
    queryKey: postKeys.home(),

    queryFn: async () => {
      const response = await getPosts(null);

      if (!response.success) {
        throw new Error(response.error);
      }

      return response.posts;
    }
  });
}

export function useFollowingPosts() {
  return useQuery({
    queryKey: postKeys.home(),

    queryFn: async () => {
      const response = await getFollowingPosts(null);

      if (!response.success) {
        throw new Error(response.error);
      }

      return response;
    }
  });
}

export function useEmblaApi(emblaApi: EmblaCarouselType[1]) {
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

  return { activeTab };
}
