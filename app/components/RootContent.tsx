"use client";

import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, Bell, Home, MessageCircle, Search } from "lucide-react";
import { ButtonCarousel, Pathname, ProfileImg, Toast } from "./Ui";
import { XLogo } from "./SvgIcon";
import { useEmbla, useScrollDisplay, useScrollHistory } from "../hooks";
import {
  createContext,
  Suspense,
  useActionState,
  useEffect,
  useState
} from "react";
import { UseEmblaCarouselType } from "embla-carousel-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { QueryClient, useQueryClient } from "@tanstack/react-query";
import QueryProvider from "./QueryProvider";
import { AuthorProps, ScrollHistory } from "../utils/type";
import { AuthContext, local, odinBook, queryKeys } from "../utils/helper";
import { HomeSidebar, useSidebar } from "./useHomeSidebar";
import { HomeSidebarContent } from "./HomeSidebarContent";
import { editProfile } from "../lib/actions/profile";
import { queryProfile, queryUnseenNotificationCount } from "../hooks-server";
import { createPost } from "../lib/actions/post";
import { createComment } from "../lib/actions/comment";
import { TOAST_TIMEOUT } from "../auth/login/page";
import { useUnseenNotificationCountMutation } from "../query-mutations/unseen-notification-count-mutation";
import { socket } from "../lib/socket-io-client";

export const ServerActionContext = createContext(null);

const postActionButtonSize = 30;

const buttonCarouselData = [
  {
    text: "For you"
  },
  {
    text: "Following"
  }
];

const footerNavLists = [
  {
    href: "/",
    Icon: Home
  },
  {
    href: "/coming-soon",
    Icon: Search
  },
  {
    href: "/notifications",
    Icon: Bell
  },
  {
    href: "/chats",
    Icon: MessageCircle
  }
];

interface RootContentProps {
  children: React.ReactNode;
  username: string;
}

type HomeEmblaContextType = {
  activeTab: number;
  emblaRef: UseEmblaCarouselType[0];
  emblaApi: UseEmblaCarouselType[1];
};

export const pathnames = [
  "/notifications",
  "/chats",
  "/search",
  "/",
  "bookmark"
];

function isShowHeader(pathname: string): boolean {
  return (
    pathname === "/" ||
    pathnames
      .filter((path) => path !== "/" && path !== "/chats")
      .some((path) => new RegExp(`${path}`).test(pathname))
  );
}

function ProfileTrigger({ data }) {
  const { openSidebar } = useSidebar();

  const profileImgUrl = data?.profileImgUrl;

  return (
    <button onClick={openSidebar}>
      {profileImgUrl && <ProfileImg profileImgUrl={`${profileImgUrl}`} />}
    </button>
  );
}

function H1({ text }: { text: string }) {
  return <h1 className="font-bold text-lg self-center text-center">{text}</h1>;
}

function HeaderWrap({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex-1 grid grid-cols-[max-content_1fr] items-center">
      {children}
    </div>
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
  activeTab,
  data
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
            <div className="flex justify-between gap-y-6 px-2">
              {pathname === "/" && <ProfileTrigger data={data} />}

              {pathname === "/notifications" ? (
                <NotificationHeader />
              ) : pathname === "/search" ? (
                <Pathname name="Search" />
              ) : pathname === "/bookmark" ? (
                <BookmarkHeader router={router} />
              ) : pathname === "/" ? (
                <Link href="/">
                  <XLogo dim="flex-profile min-h-ssm" />
                </Link>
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

function UnseenNotificationCount({ unseenNotificationCount }) {
  return (
    <div className="absolute top-[-5] right-[-5] text-black rounded-full min-w-5 h-5 bg-pri flex items-center justify-center text-sm px-1.5">
      {unseenNotificationCount?.count}
    </div>
  );
}

function FooterContent({
  unseenNotificationCount,
  unseenNotificationCountMutation
}) {
  const pathname = usePathname();
  const show =
    pathname === "/" ||
    pathnames
      .filter((path) => path !== "/")
      .some((path) => new RegExp(`^${path}$`).test(pathname));

  useEffect(() => {
    if (pathname !== "/notifications") return;

    unseenNotificationCountMutation.mutate({ action: "reset" });
  }, [pathname]);

  return (
    <>
      {show && (
        <motion.footer
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "100%", opacity: 0 }}
          className="fixed bottom-0 left-0 right-0  mx-auto border-gray-200 px-4 py-3 flex justify-between text-black bg-white-trans backdrop-blur-3xl"
        >
          {footerNavLists.map(({ href, Icon }) => {
            const isActive = pathname === href;

            return (
              <Link href={href} key={href} className="relative">
                <Icon
                  size={postActionButtonSize}
                  className={`${isActive ? "fill-black" : "fill-white"}`}
                />
                {href === "/notifications" &&
                  unseenNotificationCount?.count !== 0 && (
                    <UnseenNotificationCount
                      unseenNotificationCount={unseenNotificationCount}
                    />
                  )}
              </Link>
            );
          })}
        </motion.footer>
      )}
    </>
  );
}

export const HomeEmblaContext = createContext<HomeEmblaContextType | null>(
  null
);

export function RootContent({ user, children }: RootContentProps) {
  const queryClient = useQueryClient();

  const { activeTab, emblaApi, emblaRef } = useEmbla("/");

  const { data: unseenNotificationCount } = queryUnseenNotificationCount();

  const unseenNotificationCountMutation = useUnseenNotificationCountMutation();

  function onUnseenNotificationCountIncrement(action: "increment") {
    unseenNotificationCountMutation.mutate({ action });
  }

  useEffect(() => {
    if (!unseenNotificationCount) return;

    socket.on(user.id, onUnseenNotificationCountIncrement);

    return () => {
      socket.off(user.id, onUnseenNotificationCountIncrement);
    };
  }, [unseenNotificationCount]);

  const { data } = queryProfile(user.username, {
    notificationId: "",
    postId: ""
  });

  const postId = useSearchParams().get("postId") as string;

  const createCommentBind = createComment.bind(null, {
    postId,
    profileId: data?.id
  });

  const composeCommentActionState = useActionState(createCommentBind, null);
  const [showComposeCommentToast, setShowComposeCommentToast] = useState("");

  const [composeCommentState, _, composeCommentPending] =
    composeCommentActionState;

  const composePostActionState = useActionState(createPost, null);
  const [showComposePostToast, setShowComposePostToast] = useState("");

  const editProfileActionState = useActionState(editProfile, null);
  const [showEditToast, setShowEditToast] = useState("");

  useEffect(() => {
    if (composeCommentState?.success) {
      socket.emit("unseen-notification-count", {
        profileId: composeCommentState?.post?.authorId,
        action: "increment"
      });

      queryClient.invalidateQueries({
        queryKey: queryKeys.currentPost
      });

      queryClient.invalidateQueries({
        queryKey: queryKeys.currentComments
      });

      console.log(queryKeys.currentPost, queryKeys.currentComments);
    }
  }, [showComposeCommentToast]);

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

  const showCommentToast = !composeCommentPending && showComposeCommentToast;

  useEffect(() => {
    if (!showCommentToast) return;

    const timeout = setTimeout(() => {
      setShowComposeCommentToast("");
    }, TOAST_TIMEOUT);

    return () => {
      clearTimeout(timeout);
    };
  }, [showComposeCommentToast, composeCommentPending]);

  return (
    <AuthContext value={{ user: data }}>
      <HomeEmblaContext value={{ activeTab, emblaApi, emblaRef, show }}>
        <ServerActionContext
          value={{
            editProfileActionState,
            setShowEditToast,
            showEditToast,
            composePostActionState,
            showComposePostToast,
            setShowComposePostToast,
            composeCommentActionState,
            showComposeCommentToast,
            setShowComposeCommentToast
          }}
        >
          <HomeSidebar
            activeTab={activeTab}
            sidebarContent={<HomeSidebarContent data={data} />}
          >
            <AnimatePresence>
              {show && (
                <Suspense>
                  <HeaderContent
                    data={data}
                    activeTab={activeTab}
                    emblaApi={emblaApi}
                  />
                </Suspense>
              )}
            </AnimatePresence>

            <AnimatePresence initial={false}>
              {composeCommentPending && (
                <Toast
                  id="compose-comment-pending"
                  message="Commenting..."
                  color="neutral"
                />
              )}
              {showCommentToast && (
                <Toast
                  id="compose-comment"
                  message={
                    composeCommentState?.success
                      ? "Commented"
                      : "Failed to comment"
                  }
                  color={composeCommentState?.success ? "neutral" : "error"}
                />
              )}
            </AnimatePresence>

            {children}

            <AnimatePresence>
              {show && (
                <Suspense>
                  <FooterContent
                    unseenNotificationCount={unseenNotificationCount}
                    unseenNotificationCountMutation={
                      unseenNotificationCountMutation
                    }
                  />
                </Suspense>
              )}
            </AnimatePresence>
          </HomeSidebar>
        </ServerActionContext>
      </HomeEmblaContext>
    </AuthContext>
  );
}
