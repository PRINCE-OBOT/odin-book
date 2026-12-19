"use client";

import { AnimatePresence, motion } from "motion/react";
import { queryFollowingPosts, queryForYouPosts } from "../hooks-server";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useContext, useEffect, useRef, useState } from "react";
import { TOAST_TIMEOUT } from "../auth/login/page";
import { ErrorBoundary } from "../custom-error";
import { queryKeys } from "../utils/helper";
import { PostList, PostsCarousel } from "./PostsCarousel";
import {
  HomeEmblaContext,
  pathnames,
  ServerActionContext
} from "./RootContent";
import { Toast } from "./Ui";

function ComposePostButton({
  emblaSlideRef
}: {
  emblaSlideRef: { current: null | HTMLDivElement };
}) {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const [isPositioned, setIsPositioned] = useState(false);
  const pathname = usePathname();
  const show = pathnames
    .filter((pathname) => pathname !== "/chats")
    .includes(pathname);

  useEffect(() => {
    if (!emblaSlideRef.current || !buttonRef.current) return;
    const width = `${(emblaSlideRef?.current?.getBoundingClientRect()?.width ?? 0) / 2 - 20}px`;

    buttonRef.current.style.right = `calc(50% - ${width})`;

    setIsPositioned(true);
  }, [emblaSlideRef.current, buttonRef.current]);

  return (
    <>
      {show && (
        <motion.button
          ref={buttonRef}
          animate={{ scale: 1 }}
          exit={{ scale: 0 }}
          className={`${isPositioned ? "origin-bottom-right rounded-full bg-pri fixed bottom-20 w-17.5 h-17.5" : "hidden"}`}
        >
          <Link
            href="compose/post"
            className="absolute inset-0 flex justify-center items-center text-5xl rounded-full"
            style={{
              color: "white"
            }}
          >
            +
          </Link>
        </motion.button>
      )}
    </>
  );
}

export function HomeContent() {
  const homeEmblaContext = useContext(HomeEmblaContext);

  const emblaSlideRef = useRef<HTMLDivElement | null>(null);

  const serverActionContextObj = useContext(ServerActionContext);
  if (!serverActionContextObj) return;
  const {
    composePostActionState,
    showComposePostToast,
    setShowComposePostToast
  } = serverActionContextObj;

  const [composePostState, _, composePostPending] = composePostActionState;

  const showToast = !composePostPending && showComposePostToast;

  useEffect(() => {
    if (!showToast) return;

    const timeout = setTimeout(() => {
      setShowComposePostToast("");
    }, TOAST_TIMEOUT);

    return () => {
      clearTimeout(timeout);
    };
  }, [showComposePostToast, composePostPending]);

  if (!homeEmblaContext) return;
  const { emblaRef, activeTab, show } = homeEmblaContext;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ scale: 1.05 }}
        animate={{ scale: 1 }}
        className="flex relative flex-col h-dvh bg-background pt-30 max-w-tablet m-auto"
      >
        <PostsCarousel emblaRef={emblaRef}>
          <div className="embla__slide" ref={emblaSlideRef} key={"forYouPosts"}>
            {activeTab === 0 && (
              <ErrorBoundary title="Failed to load for you posts">
                <PostList
                  category={{
                    query: queryForYouPosts,
                    queryKey: queryKeys.forYou
                  }}
                  profileId={""}
                />
              </ErrorBoundary>
            )}
          </div>

          <div className="embla__slide" key={"followingPosts"}>
            {activeTab === 1 && (
              <ErrorBoundary title="Failed to load following posts">
                <PostList
                  category={{
                    query: queryFollowingPosts,
                    queryKey: queryKeys.following
                  }}
                  profileId={""}
                />
              </ErrorBoundary>
            )}
          </div>
        </PostsCarousel>

        <AnimatePresence>
          {show && (
            <Suspense>
              <ComposePostButton emblaSlideRef={emblaSlideRef} />
            </Suspense>
          )}
        </AnimatePresence>

        <AnimatePresence initial={false}>
          {composePostPending && (
            <Toast
              id="compose-post-pending"
              message="Posting..."
              color="neutral"
            />
          )}
          {showToast && (
            <Toast
              id="compose-post"
              message={composePostState?.success ? "Posted" : "Failed to post"}
              color={composePostState?.success ? "neutral" : "error"}
            />
          )}
        </AnimatePresence>
      </motion.div>
    </AnimatePresence>
  );
}
