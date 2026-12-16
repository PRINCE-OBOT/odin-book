import { useEffect, useRef, useState } from "react";

const TEXT_OFFSET = 1;
const DEG = 360;
const MAX_TEXT_LENGTH = DEG / TEXT_OFFSET;
const WARNING_RANGE = 20;

export function useTextLengthIndicator() {
  const textLengthRef = useRef<HTMLDivElement>(null);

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

  return {
    handleInputChange,
    content,
    setContent,
    textLengthRef,
    textLengthError,
    setTextLengthError,

  };
}

export function useMedia() {
  const mediaRef = useRef<HTMLInputElement | null>(null);
  const [mediaPreview, setMediaPreview] = useState("");
  const [mediaType, setMediaType] = useState<"image" | "video" | null>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (mediaPreview) URL.revokeObjectURL(mediaPreview); // avoid memory leaks

    setMediaPreview(URL.createObjectURL(file));
    setMediaType(file.type.startsWith("video/") ? "video" : "image");
  }

  function handleRemoveMedia() {
    if (mediaPreview) URL.revokeObjectURL(mediaPreview);
    setMediaPreview("");
    setMediaType(null);
    if (mediaRef.current) mediaRef.current.value = ""; // so the same file can be re-picked
  }

  return {
    mediaRef,
    mediaPreview,
    mediaType,
    handleFileChange,
    handleRemoveMedia
  };
}

export function useContentFocus() {
  const contentRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    contentRef?.current?.focus();
  }, [contentRef.current]);

  return { contentRef };
}
