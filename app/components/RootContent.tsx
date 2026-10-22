"use client";

import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, Bell, Home, MessageCircle, Search } from "lucide-react";
import { ButtonCarousel, Pathname, ProfileImg } from "./Ui";
import { XLogo } from "./SvgIcon";
import { useEmbla, useScrollDisplay, useScrollHistory } from "../hooks";
import { createContext, Suspense, useEffect, useState } from "react";
import { UseEmblaCarouselType } from "embla-carousel-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { QueryClient } from "@tanstack/react-query";
import QueryProvider from "./QueryProvider";
import { ScrollHistory } from "../utils/type";
import { local, odinBook } from "../utils/helper";
import { HomeSidebar, useSidebar } from "./useHomeSidebar";
import { HomeSidebarContent } from "./HomeSidebarContent";

const queryClient = new QueryClient();

const postActionButtonSize = 30;

const buttonCarouselData = [
  {
    text: "For you"
  },
  {
    text: "Following"
  }
];

interface RootContentProps {
  children: React.ReactNode;
}

type HomeEmblaContextType = {
  activeTab: number;
  emblaRef: UseEmblaCarouselType[0];
  emblaApi: UseEmblaCarouselType[1];
};

const pathnames = ["/notifications", "/chats", "/search", "/", "bookmark"];

function isShowHeader(pathname: string): boolean {
  return (
    pathname === "/" ||
    pathnames
      .filter((path) => path !== "/" && path !== "/chats")
      .some((path) => new RegExp(`${path}`).test(pathname))
  );
}

function ProfileTrigger() {
  const { openSidebar } = useSidebar();

  return (
    <button onClick={openSidebar}>
      <ProfileImg profileImgUrl="/hero_page_image.jpg" />
    </button>
  );
}

function H1({ text }: { text: string }) {
  return <h1 className="font-bold text-lg self-center text-center">{text}</h1>;
}

function HeaderWrap({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex-1 grid grid-cols-[max-content_1fr] items-center">{children}</div>
  );
}

function BookmarkHeader({ router }) {
  return (
    <HeaderWrap>
      <div onClick={() => router.back()}>
        <ArrowLeft />
      </div>
      <H1 text="Bookmark" />
    </HeaderWrap>
  );
}

function NotificationHeader() {
  return (
    <HeaderWrap>
      <ProfileTrigger />
      <H1 text="Notification" />
    </HeaderWrap>
  );
}

function HeaderContent({
  emblaApi,
  activeTab
}: Omit<HomeEmblaContextType, "emblaRef">) {
  const pathname = usePathname();
  const show = isShowHeader(pathname);

  const router = useRouter();

  return (
    <>
      {show && (
        <motion.header
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{
            bounce: 0.1
          }}
          className="flex flex-col fixed top-0 left-0 right-0 z-2  mx-auto border-gray-200 py-3 text-black bg-white"
        >
          <div className="flex flex-col gap-y-6">
            <div className="flex justify-between gap-y-6 ">
              {pathname === "/" && <ProfileTrigger />}

              {pathname === "/notifications" ? (
                <NotificationHeader />
              ) : pathname === "/search" ? (
                <Pathname name="Search" />
              ) : pathname === "/bookmark" ? (
                <BookmarkHeader router={router} />
              ) : pathname === "/" ? (
                <XLogo dim="flex-profile" />
              ) : (
                ""
              )}

              {pathname !== "/chats" && (
                <div className="flex-profile min-h-ssm rounded-full"></div>
              )}
            </div>

            {pathname === "/" && (
              <div className="flex gap-x-8">
                {buttonCarouselData.map(({ text }, index) => (
                  <ButtonCarousel
                    text={text}
                    tab={index}
                    activeTab={activeTab}
                    emblaApi={emblaApi}
                    key={index}
                  />
                ))}
              </div>
            )}
          </div>
        </motion.header>
      )}
    </>
  );
}

function FooterContent() {
  const pathname = usePathname();
  const show =
    pathname === "/" ||
    pathnames
      .filter((path) => path !== "/")
      .some((path) => new RegExp(`^${path}$`).test(pathname));

  return (
    <>
      {show && (
        <motion.footer
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "100%", opacity: 0 }}
          className="fixed bottom-0 left-0 right-0  mx-auto border-gray-200 px-4 py-3 flex justify-between text-white bg-black-trans backdrop-blur-3xl"
        >
          <Link href="/">
            <Home size={postActionButtonSize} />
          </Link>

          <Link href="/coming-soon">
            <Search size={postActionButtonSize} />
          </Link>

          <Link href="/notifications">
            <Bell size={postActionButtonSize} />
          </Link>

          <Link href="/chats">
            <MessageCircle size={postActionButtonSize} />
          </Link>
        </motion.footer>
      )}
    </>
  );
}

function ComposePostButton() {
  const pathname = usePathname();
  const show = pathnames
    .filter((pathname) => pathname !== "/chats")
    .includes(pathname);

  return (
    <>
      {show && (
        <motion.button
          animate={{ scale: 1 }}
          exit={{ scale: 0 }}
          className="origin-bottom-right rounded-full bg-pri fixed left-[calc(50dvw+calc(var(--mobile)/2))] translate-x-[calc(-100%-20px)] bottom-20 w-[70px] h-[70px]"
        >
          <Link
            href="compose/post"
            className="absolute inset-0 flex justify-center items-center text-5xl rounded-full text-white"
          >
            +
          </Link>
        </motion.button>
      )}
    </>
  );
}

export const HomeEmblaContext = createContext<HomeEmblaContextType | null>(
  null
);

export function RootContent({ children }: RootContentProps) {
  const { activeTab, emblaApi, emblaRef } = useEmbla("/");

  const homePage = (["forYou", "following"] as ScrollHistory[])[activeTab];
  useScrollHistory({ homePage });
  const { show } = useScrollDisplay({ homePage });

  useEffect(() => {
    window.__TANSTACK_QUERY_CLIENT__ = queryClient;
  }, [queryClient]);

  useEffect(() => {
    const handleUnload = () => {
      local.remove(odinBook.scrollHistory);
    };

    window.addEventListener("unload", handleUnload);
    return () => window.removeEventListener("unload", handleUnload);
  }, []);

  return (
    <HomeEmblaContext value={{ activeTab, emblaApi, emblaRef }}>
      <QueryProvider>
        <HomeSidebar
          activeTab={activeTab}
          sidebarContent={<HomeSidebarContent username={"grace123"} />}
        >
          <AnimatePresence>
            {show && (
              <Suspense>
                <HeaderContent activeTab={activeTab} emblaApi={emblaApi} />
              </Suspense>
            )}
          </AnimatePresence>

          {children}

          <AnimatePresence>
            {show && (
              <Suspense>
                <ComposePostButton />
              </Suspense>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {show && (
              <Suspense>
                <FooterContent />
              </Suspense>
            )}
          </AnimatePresence>
        </HomeSidebar>
      </QueryProvider>
    </HomeEmblaContext>
  );
}
