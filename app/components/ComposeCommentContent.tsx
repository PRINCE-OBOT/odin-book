"use client";

import { motion } from "motion/react";

import { useActionState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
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
import { usePost } from "@/app/hooks-server";
import { createComment } from "../lib/actions/comment";
import Link from "next/link";

function ReplyTo({ username }) {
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
  const router = useRouter();
  const { handleInputChange, content, textLengthRef, textLengthError } =
    useTextLengthIndicator();
  const { handleRemoveMedia, handleFileChange, mediaRef, mediaPreview } =
    useMedia();
  const { contentRef } = useContentFocus();

  const previousPage = useSearchParams().get("previousPage") as
    "forYou" | "following";
  const postId = useSearchParams().get("postId") as string;

  console.log(previousPage, postId);
  if (!previousPage) return;
  const { data } = usePost(postId, previousPage as "following" | "forYou");

  const [commentState, commentAction, commentPending] = useActionState(
    createComment,
    null
  );

  const isDisabledBtn =
    content.length <= 0 || textLengthError < 0 ? true : false;

  return (
    <motion.form
      action={commentAction}
      initial={{ scale: 0.9 }}
      animate={{ scale: 1 }}
      className="h-dvh flex flex-col gap-y-3 py-2"
    >
      <ComposeHeader
        isDisabledBtn={isDisabledBtn}
        router={router}
        actionText="Reply"
      />

      <ReplyTo username={data?.author?.username} />

      <ComposeMain
        handleInputChange={handleInputChange}
        content={content}
        contentRef={contentRef}
        placeholder={"Post your reply"}
      />

      <ComposeMediaPreview
        mediaPreview={mediaPreview}
        handleRemoveMedia={handleRemoveMedia}
      />

      <ComposeMediaFooter
        mediaRef={mediaRef}
        handleFileChange={handleFileChange}
        textLengthRef={textLengthRef}
        textLengthError={textLengthError}
      />
    </motion.form>
  );
}
