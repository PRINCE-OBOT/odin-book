"use client";

import { getCurrentPage, local, odinBook } from "@/app/utils/helper";
import useEmblaCarousel from "embla-carousel-react";
import { useEffect, useRef, useState } from "react";
import {
  PagesBookmarkProp,
  PagesPostProp
} from "./query-mutations/bookmark-mutation";
import { CategoryProps, ScrollHistory, usePaginationProps } from "./utils/type";

export function useScrollDisplay({ homePage }: { homePage: string }) {
  const [lastScrollY, setLastScrollY] = useState(0);
  const [show, setShow] = useState(true);

  const currentPage = getCurrentPage({ homePage });

  useEffect(() => {
    const handleScroll = () => {
      const history = local.get(odinBook.scrollHistory);

      const currentScrollY = window.scrollY;

      //Preserve the Header and Footer component, when user just navigate to it for the recently
      if (currentScrollY > lastScrollY && history.page === currentPage) {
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
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: false,
    watchDrag: (api, event) => {
      const clientX =
        "touches" in event
          ? (event as TouchEvent).touches[0].clientX
          : (event as MouseEvent).clientX;

      // We need the current active tab.
      // If your useEmbla already tracks activeTab, use it.
      // Otherwise you can read it from the api:
      const currentIndex = api.selectedScrollSnap(); // 0 = For you

      // If we are on For you and the gesture starts near the left half of the screen,
      // let the sidebar take it (so it feels natural)
      if (currentIndex === 0 && clientX < window.innerWidth * 0.6) {
        return false; // Embla ignores → sidebar handles it
      }

      return true; // normal Embla behaviours
    }
  });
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

export function useScrollHistory({ homePage }: { homePage: ScrollHistory }) {
  const [windowScrollY, setWindowScrollY] = useState(0);
  const currentPage: string = getCurrentPage({ homePage }) || "";

  useEffect(() => {
    function handleScroll() {
      const history = local.get(odinBook.scrollHistory);
      const scrollY = window.scrollY;
      // Only set the current history to localStorage when the page is the same with the page in localStorage
      // to avoid the previous registered page (e.g forYouPost) to get the scroll of the current Window.scrollY
      // due to the fact that the handleScroll function still hold reference to the previous page variable

      if (history.page === currentPage) {
        local.set(odinBook.scrollHistory, {
          ...history,
          [currentPage]: scrollY
        });
      }

      setWindowScrollY(scrollY);
    }

    window.addEventListener("scroll", handleScroll, {
      passive: true
    });

    return () => window.removeEventListener("scroll", handleScroll);
  }, [windowScrollY]);

  useEffect(() => {
    const history = local.get(odinBook.scrollHistory);

    if (!history) {
      local.set(odinBook.scrollHistory, {
        forYou: 0,
        following: 0,
        page: currentPage
      });
    } else {
      history.page = currentPage;
      local.set(odinBook.scrollHistory, history);
      window.scrollTo({ top: history[currentPage], behavior: "instant" });
    }
  }, [currentPage]);
}

export function useLockScroll() {
  useEffect(() => {
    const postDetailModal = document.querySelector("[data-interceptor]");

    if (postDetailModal) document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);
}

export function usePagination({
  profileId,
  category
}: {
  profileId?: string;
  category: CategoryProps;
}): usePaginationProps {
  const observerRef = useRef<HTMLDivElement>(null);

  const { data, fetchNextPage, isLoading, isFetchingNextPage, hasNextPage } =
    category.query({
      profileId: profileId ?? ""
    });

  useEffect(() => {
    const el = observerRef.current;

    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isFetchingNextPage && hasNextPage) {
          fetchNextPage();
        }
      },
      {
        threshold: 0.5
      }
    );

    observer.observe(el);

    return () => observer.disconnect();
  }, [observerRef.current]);

  return {
    observerRef,
    data: data as {
      pages: PagesPostProp[] | PagesBookmarkProp[];
      pageParams: string | null;
    },
    isFetchingNextPage,
    hasNextPage,
    isLoading
  };
}
