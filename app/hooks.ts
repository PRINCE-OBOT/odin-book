import { useQuery } from "@tanstack/react-query";
import { postKeys } from "@/app/utils/helper";

import useEmblaCarousel from "embla-carousel-react";
import { useEffect, useState } from "react";
import { getFollowingPosts, getPosts } from "./lib/actions/post";
import { ScrollHistory } from "./utils/type";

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

export function useEmbla(pathname?: string) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: false });
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    if (!emblaApi) return;

    // Remember recent active tab in only home page
    if (pathname === "/") emblaApi?.scrollTo(activeTab, true);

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
/* 
get scroll from storate
send it to the current page
set the value to local storage  and update the scroll history
when i scroll, save it back to storage */

const odinBook = {
  scrollHistory: "odin-book:scroll-history"
};

class Local {
  get(key: string) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  }

  set(key: string, value: unknown) {
    localStorage.setItem(key, JSON.stringify(value));
  }
}

const local = new Local();

export function useScrollHistory({ page }: { page: ScrollHistory }) {
  const [scrollHistory, setScrollHistory] = useState(0);

  useEffect(() => {
    function handleScroll() {
      const history = local.get(odinBook.scrollHistory);
      const scrollY = window.scrollY;

      // Only set the current history to localStorage when the page is the same with the page in localStorage
      // to avoid the previous register page (e.g forYouPost) to get the scroll of the current Window.scrollY
      // due to the fact that the handleScroll function still hold reference to the previous page variable

      if (history.page === page) {
        local.set(odinBook.scrollHistory, {
          ...history,
          [page]: scrollY
        });
      }

      setScrollHistory(scrollY);
    }

    window.addEventListener("scroll", handleScroll, {
      passive: true
    });

    return () => window.removeEventListener("scroll", handleScroll);
  }, [scrollHistory]);

  useEffect(() => {
    const history = local.get(odinBook.scrollHistory);

    if (!history) {
      local.set(odinBook.scrollHistory, {
        forYouPost: 0,
        following: 0,
        page
      });
    } else {
      history.page = page;
      local.set(odinBook.scrollHistory, history);
      window.scrollTo({ top: history[page], behavior: "instant" });
    }
  }, [page]);

  return { scrollHistory };
}
