"use client";

import { motion } from "motion/react";

import { useActionState, useEffect, useRef, useState } from "react";
import { createPost } from "../../lib/actions/post";
import { useRouter } from "next/navigation";
import {
  ComposeHeader,
  ComposeMain,
  ComposeMediaFooter,
  ComposeMediaPreview
} from "@/app/components/ComposeUi";

const TEXT_OFFSET = 1;
const DEG = 360;
const MAX_TEXT_LENGTH = DEG / TEXT_OFFSET;
const WARNING_RANGE = 20;

export default function ComposePostPage() {
  const router = useRouter();

  const contentRef = useRef<HTMLTextAreaElement>(null);
  const mediaRef = useRef<HTMLInputElement>(null);
  const textLengthRef = useRef<HTMLDivElement>(null);

  const [postState, postAction, postPending] = useActionState(createPost, null);
  const [content, setContent] = useState("");
  const [textLengthError, setTextLengthError] = useState(0);
  const [mediaPreview, setMediaPreview] = useState("");

  const isDisabledBtn =
    content.length <= 0 || textLengthError < 0 ? true : false;

  function handleInputChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const currentContent = e.target.value;
    const indicatorValue = TEXT_OFFSET * currentContent.length;
    const isTextLengthWarning =
      indicatorValue >= MAX_TEXT_LENGTH - WARNING_RANGE;
    const isTextLengthError = indicatorValue > MAX_TEXT_LENGTH;
    const curTextLengthError = isTextLengthError
      ? MAX_TEXT_LENGTH - indicatorValue
      : 0;

    if (textLengthRef.current) {
      if (isTextLengthError) {
        textLengthRef.current.style.background = "transparent";
      } else {
        textLengthRef.current.style.background = `linear-gradient(black, black) padding-box, conic-gradient(var(${isTextLengthError ? "--error" : isTextLengthWarning ? "--warning" : "--pri"}) 0deg ${indicatorValue}deg, grey ${indicatorValue}deg 360deg) border-box`;
      }
    }

    setContent(currentContent);
    setTextLengthError(curTextLengthError);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    setMediaPreview(objectUrl);
  }

  function handleRemoveMedia() {
    setMediaPreview("");

    if (mediaRef.current) {
      mediaRef.current.value = "";
    }
  }

  useEffect(() => {
    contentRef?.current?.focus();
  }, [contentRef.current]);

  return (
    <motion.form
      action={postAction}
      initial={{ scale: 0.9 }}
      animate={{ scale: 1 }}
      className="h-dvh flex flex-col gap-y-3 py-2"
    >
      <ComposeHeader isDisabledBtn={isDisabledBtn} router={router} />

      <ComposeMain
        handleInputChange={handleInputChange}
        content={content}
        contentRef={contentRef}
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
