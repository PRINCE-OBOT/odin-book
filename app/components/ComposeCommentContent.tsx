"use client";

import { motion } from "motion/react";

import {
  ComposeHeader,
  ComposeMain,
  ComposeMediaFooter,
  ComposeMediaPreview
} from "@/app/components/ComposeUi";
import {
  useContentFocus,
  useMedia,
  useTextLengthIndicator
} from "@/app/compose-hook";
import { queryPost } from "@/app/hooks-server";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useContext, useEffect, useRef } from "react";
import { AuthContext } from "../utils/helper";
import { ServerActionContext } from "./RootContent";

function ReplyTo({ username }: { username: String }) {
  return (
    <div className="flex items-center gap-x-1">
      <div className="text-faint">Replying to </div>{" "}
      <Link href={`/${username}`} className="text-pri">
        {" "}
        {username}
      </Link>
    </div>
  );
}

export function ComposeCommentContent() {
  const userObj = useContext(AuthContext);
  if (!userObj) return;
  const { user } = userObj;

  const router = useRouter();

  const commentFormRef = useRef<HTMLFormElement | null>(null);

  const {
    handleInputChange,
    content,
    setContent,
    textLengthRef,
    textLengthError,
    setTextLengthError
  } = useTextLengthIndicator();

  const {
    handleRemoveMedia,
    handleFileChange,
    mediaRef,
    mediaPreview,
    mediaType
  } = useMedia();

  const { contentRef } = useContentFocus();

  const postId = useSearchParams().get("postId") as string;

  const { data } = queryPost(postId);

  const serverActionContextObj = useContext(ServerActionContext);

  if (!serverActionContextObj) return;

  const { composeCommentActionState, setShowComposeCommentToast } =
    serverActionContextObj;

  const [_, commentAction, __] = composeCommentActionState;

  const isDisabledBtn =
    content.length <= 0 || textLengthError < 0 ? true : false;

  useEffect(() => {
    if (!commentFormRef) return;

    commentFormRef?.current?.reset();
    setTextLengthError(0);
    handleRemoveMedia();
    setContent("");
  }, [commentFormRef]);

  function handleSubmit(e: React.SubmitEvent) {
    setShowComposeCommentToast("show-compose-post-toast");

    router.back();
  }

  return (
    <motion.form
      onSubmit={handleSubmit}
      ref={commentFormRef}
      action={commentAction}
      initial={{ scale: 0.9 }}
      animate={{ scale: 1 }}
      className="absolute inset-0 flex flex-col gap-y-3 py-2 max-w-tablet m-auto"
    >
      <ComposeHeader
        isDisabledBtn={isDisabledBtn}
        router={router}
        actionText="Reply"
      />

      <ReplyTo username={data?.author?.username!} />

      <ComposeMain
        handleInputChange={handleInputChange}
        content={content}
        contentRef={contentRef}
        placeholder={"Post your reply"}
        textAreaName={"content"}
        user={user}
      />

      <ComposeMediaPreview
        mediaPreview={mediaPreview}
        mediaType={mediaType}
        handleRemoveMedia={handleRemoveMedia}
      />

      <ComposeMediaFooter
        mediaRef={mediaRef}
        handleFileChange={handleFileChange}
        textLengthRef={textLengthRef}
        textLengthError={textLengthError}
        inputUploaderName="comment-media"
      />
    </motion.form>
  );
}
