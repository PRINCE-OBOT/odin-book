"use client";

import { motion } from "motion/react";

import {
  ComposeHeader,
  ComposeMain,
  ComposeMediaFooter,
  ComposeMediaPreview
} from "@/app/components/ComposeUi";
import { ServerActionContext } from "@/app/components/RootContent";
import {
  useContentFocus,
  useMedia,
  useTextLengthIndicator
} from "@/app/compose-hook";
import { AuthContext } from "@/app/utils/helper";
import { useRouter } from "next/navigation";
import { useContext, useEffect, useRef } from "react";

export default function ComposePostPage() {
  const router = useRouter();

  const userObj = useContext(AuthContext);
  if (!userObj) return;
  const user = userObj.user;

  const formRef = useRef<HTMLFormElement | null>(null);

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

  const serverActionContext = useContext(ServerActionContext);
  if (!serverActionContext) return;
  const { composePostActionState, setShowComposePostToast } =
    serverActionContext;

  const [_postState, postAction, _postPending] = composePostActionState;

  const isDisabledBtn =
    content.length <= 0 || textLengthError < 0 ? true : false;

  useEffect(() => {
    if (!formRef) return;

    formRef?.current?.reset();
    setTextLengthError(0);
    handleRemoveMedia();
    setContent("");
  }, [formRef]);

  function handleSubmit(e: React.SubmitEvent) {
    setShowComposePostToast("show-compose-post-toast");

    router.back();
  }

  return (
    <motion.form
      ref={formRef}
      action={postAction}
      onSubmit={handleSubmit}

      initial={{ scale: 0.9 }}
      animate={{ scale: 1 }}
      className="absolute inset-0 flex flex-col gap-y-3 py-2 px-2 max-w-tablet m-auto"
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
        inputUploaderName="media"
      />
    </motion.form>
  );
}
