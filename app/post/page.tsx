"use client";

import { motion, AnimatePresence } from "motion/react";
import { ProfileImg } from "../components/Ui";
import { Image } from "lucide-react";
import { useRef, useState } from "react";

// allow text is 100
// when text is 100 - length = 20
// it should yellow background and showing the text remaining
// when it is less than 0 it should be red

export default function PostPage() {
  const textLengthRef = useRef<HTMLDivElement>(null);
  const [content, setContent] = useState("");

  function handleInputChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const currentContent = e.target.value;
    const TEXT_LENGTH_OFFSET = 10 * currentContent.length;

    if (textLengthRef.current) {
      textLengthRef.current.style.background = `linear-gradient(black, black) padding-box, conic-gradient(var(--pri) 0deg ${TEXT_LENGTH_OFFSET}deg, grey ${TEXT_LENGTH_OFFSET}deg 360deg) border-box`;
    }

    setContent(currentContent);
  }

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
          name="post"
          id="post"
          placeholder="What's happening?"
          className="p-2 flex-1"
          value={content}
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
            ref={textLengthRef}
            className="w-[34px] h-[34px] rounded-full bg-transparent border-4 border-transparent"
          ></div>
        </div>
      </div>
    </motion.form>
  );
}
