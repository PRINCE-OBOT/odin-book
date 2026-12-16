import { Image } from "lucide-react";
import { InputUploader, ProfileImg } from "./Ui";
import Link from "next/link";
import { ChangeEvent, RefObject } from "react";
import { AuthorProps } from "../utils/type";
import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";

export function ComposeHeader({
  isDisabledBtn,
  actionText,
  router
}: {
  isDisabledBtn: boolean;
  actionText: string;
  router: AppRouterInstance;
}) {
  return (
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
        disabled={isDisabledBtn}
        className="px-5 py-1 bg-pri rounded-3xl disabled:bg-pri/50"
      >
        {actionText}
      </button>
    </div>
  );
}

export function ComposeMain({
  handleInputChange,
  content,
  contentRef,
  placeholder,
  textAreaName,
  user
}: {
  handleInputChange: (e: ChangeEvent<HTMLTextAreaElement, Element>) => void;
  content: string;
  contentRef: RefObject<HTMLTextAreaElement | null>;
  placeholder: string;
  textAreaName: string;
  user: AuthorProps;
}) {
  if (!user) return;

  return (
    <div className="flex flex-1">
      <Link href={`/${user.username}`} className="self-start">
        <ProfileImg profileImgUrl={user.profileImgUrl!} />
      </Link>
      <textarea
        name={textAreaName}
        id={textAreaName}
        placeholder={placeholder}
        className="p-2 flex-1 focus:outline-none resize-none scrollbar-hide"
        value={content}
        ref={contentRef}
        wrap="hard"
        onChange={handleInputChange}
      ></textarea>
    </div>
  );
}

export function ComposeMediaPreview({
  mediaPreview,
  mediaType,
  handleRemoveMedia
}: {
  mediaPreview: string;
  mediaType: "image" | "video" | null;
  handleRemoveMedia: () => void;
}) {
  if (!mediaPreview) return null;

  return (
    <div className="relative max-w-fit">
      {mediaType === "video" ? (
        <video
          src={mediaPreview}
          controls
          muted
          playsInline
          className="max-h-37.5 object-contain"
        />
      ) : (
        <img
          src={mediaPreview}
          alt="Selected media preview"
          className="max-h-37.5 object-contain"
        />
      )}
      <button
        type="button"
        onClick={handleRemoveMedia}
        className="absolute top-1 right-1 text-error bg-black-trans p-2 rounded-full h-7 w-7 flex justify-center items-center"
      >
        x
      </button>
    </div>
  );
}

export function ComposeMediaFooter({
  mediaRef,
  handleFileChange,
  textLengthRef,
  textLengthError,
  inputUploaderName
}: {
  mediaRef: RefObject<HTMLInputElement | null>;
  handleFileChange: (e: ChangeEvent<HTMLInputElement, Element>) => void;
  textLengthRef: RefObject<HTMLDivElement | null>;
  textLengthError: number;
  inputUploaderName: string;
}) {
  return (
    <div className="flex justify-between items-center text-pri sticky bottom-0 ">
      <div>
        <div className="relative max-w-5 overflow-x-hidden">
          <InputUploader
            ref={mediaRef}
            name={inputUploaderName}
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
  );
}
