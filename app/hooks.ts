"use client";

import useEmblaCarousel from "embla-carousel-react";
import { useEffect, useState } from "react";
import { getCurrentPage, local, odinBook } from "@/app/utils/helper";
import { ScrollHistory } from "./utils/type";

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

export function useScrollHistory({ homePage }: { homePage: ScrollHistory }) {
  const [windowScrollY, setWindowScrollY] = useState(0);
  const currentPage: string = getCurrentPage({ homePage });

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
    const postDetailModal = document.querySelector(
      '[data-modal="post-detail"]'
    );

    if (postDetailModal) document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);
}
