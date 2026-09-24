"use client";

import { motion } from "motion/react";

import { useActionState } from "react";
import { createPost } from "../../lib/actions/post";
import { useRouter } from "next/navigation";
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

function ReplyTo({ username }) {
  return (
    <div className="flex items-center gap-x-1">
      <div className="text-faint">Replying to </div> <div> {username}</div>
    </div>
  );
}

export default function ComposeCommentPage() {
  const router = useRouter();
  const { handleInputChange, content, textLengthRef, textLengthError } =
    useTextLengthIndicator();
  const { handleRemoveMedia, handleFileChange, mediaRef, mediaPreview } =
    useMedia();
  const { contentRef } = useContentFocus();

  const [postState, postAction, postPending] = useActionState(createPost, null);

  const isDisabledBtn =
    content.length <= 0 || textLengthError < 0 ? true : false;

  return (
    <motion.form
      action={postAction}
      initial={{ scale: 0.9 }}
      animate={{ scale: 1 }}
      className="h-dvh flex flex-col gap-y-3 py-2"
    >
      <ComposeHeader
        isDisabledBtn={isDisabledBtn}
        router={router}
        actionText="Reply"
      />

      <ReplyTo username={"@graceok"} />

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
