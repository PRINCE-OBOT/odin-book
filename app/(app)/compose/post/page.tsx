"use client";

import { motion } from "motion/react";

import { useActionState } from "react";
import { createPost } from "../../../lib/actions/post";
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

export default function ComposePostPage() {
  const router = useRouter();
  const { handleInputChange, content, textLengthRef, textLengthError } =
    useTextLengthIndicator();
  const { handleRemoveMedia, handleFileChange, mediaRef, mediaPreview } =
    useMedia();
  const { contentRef } = useContentFocus();

  const [postState, postAction, postPending] = useActionState(createPost, null);

  const isDisabledBtn =
    content.length <= 0 || textLengthError < 0 ? true : false;

  const isSuccess = postState?.success;

  if (isSuccess) {
    router.back();
  }

  return (
    <motion.form
      action={postAction}
      initial={{ scale: 0.9 }}
      animate={{ scale: 1 }}
      className="absolute inset-0 flex flex-col gap-y-3 py-2 px-2"
    >
      <ComposeHeader
        isDisabledBtn={isDisabledBtn}
        router={router}
        actionText={"Post"}
      />

      <ComposeMain
        handleInputChange={handleInputChange}
        content={content}
        contentRef={contentRef}
        placeholder="What's happening?"
        textAreaName={"caption"}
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
        inputUploaderName="media"
      />
    </motion.form>
  );
}
