"use client";

import { motion, AnimatePresence } from "motion/react";
import { Bell, Home, MessageCircle, Search } from "lucide-react";
import { ButtonCarousel, Pathname, ProfileImg } from "./Ui";
import { XLogo } from "./SvgIcon";
import { useEmbla, useScroll } from "../hooks";
import { createContext, Suspense } from "react";
import { UseEmblaCarouselType } from "embla-carousel-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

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

type EmblaContextType = {
  activeTab: number;
  emblaRef: UseEmblaCarouselType[0];
  emblaApi: UseEmblaCarouselType[1];
};

export const EmblaContext = createContext<EmblaContextType | null>(null);

function PathnameHeader() {
  const pathname = usePathname();

  return pathname === "/notifications" ? (
    <Pathname name="Notifications" />
  ) : pathname === "/chat" ? (
    <Pathname name="Chat" />
  ) : pathname === "/search" ? (
    <Pathname name="Search" />
  ) : null;
}

function ButtonCarouselWrap({
  activeTab,
  emblaApi
}: Omit<EmblaContextType, "emblaRef">) {
  const pathname = usePathname();

  return (
    pathname === "/" && (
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
    )
  );
}

export function RootContent({ children }: RootContentProps) {
  const { show } = useScroll();
  const { activeTab, emblaApi, emblaRef } = useEmbla();

  return (
    <EmblaContext value={{ activeTab, emblaApi, emblaRef }}>
      <AnimatePresence>
        {show && (
          <motion.header
            initial={{ y: "-100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "-100%", opacity: 0 }}
            transition={{
              bounce: 0.1
            }}
            className="flex flex-col fixed top-0 left-0 right-0 z-2 max-w-mobile mx-auto border-gray-200 py-3 text-white bg-black"
          >
            <div className="flex justify-between gap-y-6 ">
              <ProfileImg profileImgUrl="/hero_page_image.jpg" />

              <Suspense>
                <PathnameHeader />
              </Suspense>

              <div className="flex-profile min-h-ssm rounded-full"></div>

              <Suspense>
                <ButtonCarouselWrap activeTab={activeTab} emblaApi={emblaApi} />
              </Suspense>
            </div>
          </motion.header>
        )}
      </AnimatePresence>

      {children}

      <AnimatePresence>
        {show && (
          <motion.footer
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            className="fixed bottom-0 left-0 right-0 max-w-mobile mx-auto border-gray-200 px-4 py-3 flex justify-between text-white bg-black-trans backdrop-blur-3xl"
          >
            <Link href="/">
              <Home size={postActionButtonSize} />
            </Link>

            <Link href="/">
              <Search size={postActionButtonSize} />
            </Link>

            <Link href="/notifications">
              <Bell size={postActionButtonSize} />
            </Link>

            <Link href="">
              <MessageCircle size={postActionButtonSize} />
            </Link>
          </motion.footer>
        )}
      </AnimatePresence>
    </EmblaContext>
  );
}
