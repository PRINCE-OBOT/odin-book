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

export function useScrollHistory({ page }: { page: ScrollHistory }) {
  const [scrollHistory, setScrollHistory] = useState({
    forYouPost: 0,
    following: 0,
    windowScroll: 0,
    page
  });

  useEffect(() => {
    function handleScroll() {
      setScrollHistory(() => {
        const history = localStorage.getItem("odin-book:scroll-history");

        const scrollHistoryData = {
          ...JSON.parse(history),
          [page]: window.scrollY,
          windowScroll: window.scrollY
        };

        // console.log(page, page);
        if (JSON.parse(history)?.page === page) {
          console.log(scrollHistoryData);

          localStorage.setItem(
            "odin-book:scroll-history",
            JSON.stringify(scrollHistoryData)
          );
        }

        // console.log("scrollHistoryData", scrollHistoryData);

        return scrollHistoryData;
      });
    }

    window.addEventListener("scroll", handleScroll, {
      passive: true
    });

    return () => window.removeEventListener("scroll", handleScroll);
  }, [scrollHistory.windowScroll]);

  useEffect(() => {
    const history = localStorage.getItem("odin-book:scroll-history");

    if (!history) {
      localStorage.setItem(
        "odin-book:scroll-history",
        JSON.stringify(scrollHistory)
      );

      // console.log('what is it')
    } else {
      setScrollHistory(JSON.parse(history));
      // console.log("what is ah", JSON.parse(history));
    }

    window.scrollTo({ top: scrollHistory[page], behavior: "instant" });
  }, []);

  useEffect(() => {
    const history = localStorage.getItem("odin-book:scroll-history");

    const currentHistoryData = JSON.parse(history);

    currentHistoryData.page = page;

    // console.log(currentHistoryData);
    localStorage.setItem(
      "odin-book:scroll-history",
      JSON.stringify(currentHistoryData)
    );
    setScrollHistory(currentHistoryData);

    window.scrollTo({ top: currentHistoryData[page], behavior: "instant" });
  }, [page]);

  return { scrollHistory };
}
