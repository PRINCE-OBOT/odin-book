"use client";

import { motion } from "motion/react";
import { ProfileImg } from "../components/Ui";
import { Image } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const TEXT_OFFSET = 1;
const DEG = 360;
const MAX_TEXT_LENGTH = DEG / TEXT_OFFSET;
const WARNING_RANGE = 20;

export default function PostPage() {
  const textLengthRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLTextAreaElement>(null);
  const [content, setContent] = useState("");
  const [textLengthError, setTextLengthError] = useState(0);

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

  useEffect(() => {
    contentRef?.current?.focus();
  }, [contentRef.current]);

  return (
    <motion.form
      initial={{ scale: 0.9 }}
      animate={{ scale: 1 }}
      className="h-dvh flex flex-col gap-y-3 py-2"
    >
      <div className="flex justify-between p-2">
        <button className="text-3xl">x</button>
        <button className="px-5 py-2 bg-pri rounded-3xl">Post</button>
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

      <div className="flex justify-between items-center text-pri sticky bottom-0">
        <div>
          <div>
            <Image />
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
