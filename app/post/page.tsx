"use client";

import { motion } from "motion/react";
import { ProfileImg } from "../components/Ui";
import { Image } from "lucide-react";
import { useActionState, useEffect, useRef, useState } from "react";
import { createPost } from "../lib/actions/post";
import { useRouter } from "next/navigation";

const TEXT_OFFSET = 1;
const DEG = 360;
const MAX_TEXT_LENGTH = DEG / TEXT_OFFSET;
const WARNING_RANGE = 20;

export default function PostPage() {
  const router = useRouter();
 
  const contentRef = useRef<HTMLTextAreaElement>(null);
  const mediaRef = useRef<HTMLInputElement>(null);
  const textLengthRef = useRef<HTMLDivElement>(null);
  
  const [postState, postAction, postPending] = useActionState(createPost, null);
  const [content, setContent] = useState("");
  const [textLengthError, setTextLengthError] = useState(0);
  const [mediaPreview, setMediaPreview] = useState("");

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

  function removeMedia() {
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
      <div className="flex justify-between p-2">
        <button
          type="button"
          className="text-3xl"
          onClick={() => {
            router.back();
          }}
        >
          x
        </button>
        <button
          disabled={textLengthError < 0 ? true : false}
          className="px-5 py-2 bg-pri rounded-3xl disabled:bg-pri/50"
        >
          Post
        </button>
      </div>

      <div className="flex flex-1">
        <ProfileImg profileImgUrl="/hero_page_image.jpg" />
        <textarea
          name="content"
          id="content"
          placeholder="What's happening?"
          className="p-2 flex-1 focus:outline-none resize-none"
          value={content}
          ref={contentRef}
          wrap="hard"
          onChange={handleInputChange}
        ></textarea>
      </div>

      {mediaPreview && (
        <div className="relative max-w-fit">
          <img
            src={mediaPreview}
            className="max-h-[150px] object-contain"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
          <button
            onClick={removeMedia}
            className="absolute top-1 right-1 text-error bg-black-trans p-2 rounded-full h-7 w-7 flex justify-center items-center"
          >
            x
          </button>
        </div>
      )}

      <div className="flex justify-between items-center text-pri sticky bottom-0 ">
        <div>
          <div className="relative max-w-[20px] overflow-x-hidden">
            <input
              ref={mediaRef}
              name="media"
              type="file"
              className="absolute inset-0 opacity-0"
              onChange={handleFileChange}
            />
            <Image size={20} />
          </div>
        </div>
        <div>
          <div
            data-testid="text-length-indicator"
            ref={textLengthRef}
            className="flex justify-center items-center w-[32px] h-[32px] rounded-full bg-transparent border-4 border-transparent text-error text-sm"
          >
            {textLengthError ? textLengthError : ""}
          </div>
        </div>
      </div>
    </motion.form>
  );
}


// [profile]
// [slug]
// prince
// data of prince
// okon
// data of prince 
// okon