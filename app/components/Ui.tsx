"use client";

import React from "react";
import { AnimatePresence, motion } from "motion/react";

import { SvgIconProps } from "../utils/type";

import {
  Bookmark,
  Heart,
  MessageCircle,
  Repeat2,
  X,
  type LucideIcon
} from "lucide-react";
import type { ComponentType, RefObject } from "react";
import type { EmblaCarouselType } from "embla-carousel";
import { useRouter } from "next/navigation";

interface ButtonProps {
  CustomIcon?: ComponentType<SvgIconProps>;
  Icon?: LucideIcon;
  text: string;
  pending: boolean;
}

export function Button({ Icon, CustomIcon, text, pending }: ButtonProps) {
  return (
    <button
      disabled={pending}
      className="flex flex-1 items-center justify-center gap-x-2 text-nowrap dark:text-black dark:bg-white p-3 rounded-2xl"
    >
      {Icon && <Icon />}
      {CustomIcon && <CustomIcon dim="flex-[0_0_20px]" />}
      {text}
      {pending && <Spinner />}
    </button>
  );
}

interface FormProps {
  action: () => void;
  children: React.ReactNode;
}

export function Form({ action, children }: FormProps) {
  return (
    <form className="flex flex-1 max-h-fit" action={action}>
      {children}
    </form>
  );
}

interface SeparatorProps {
  text: string;
}

export function Separator({ text }: SeparatorProps) {
  return (
    <div className="flex items-center gap-x-2">
      <div className=" flex-1 border-t-2"></div>
      <div>{text}</div>
      <div className=" flex-1 border-t-2"></div>
    </div>
  );
}

interface InputProps {
  id?: string;
  placeholder: string;
  name: string;
  type: string;
  value?: string;
  hidden?: boolean;
  readOnly?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function Input({
  id,
  placeholder,
  name,
  type,
  hidden,
  readOnly,
  value,
  onChange
}: InputProps) {
  return (
    <input
      id={id}
      type={type}
      placeholder={placeholder}
      name={name}
      hidden={hidden}
      readOnly={readOnly}
      value={value}
      onChange={onChange}
      className="flex-1 min-h-14 border-1 border-gray-500 rounded-lg h-12 px-2"
    />
  );
}

export function Period({ key }: { key?: "faint" }) {
  const style = {
    faint: "text-faint"
  };

  return <div className={`${style[key || "faint"]}`}>•</div>;
}

export function Spinner() {
  const size = {
    sm: "w-4 h-4"
  };
  return (
    <div
      className={`${size.sm} rounded-full border-2 border-white border-t-black dark:border-black dark:border-t-white animate-spin`}
      aria-label="Loading"
      role="status"
    />
  );
}

interface FieldWrapProps {
  children: React.ReactNode;
}

export function FieldWrap({ children }: FieldWrapProps) {
  return <div className="flex flex-col gap-y-2">{children}</div>;
}

export function FieldError({ message }: { message: string }) {
  return <div className="text-red-700">{message}</div>;
}

interface ToastProps {
  message: string | undefined;
  color: "warning" | "success" | "neutral";
}

export function Toast({ message, color }: ToastProps) {
  const colorMap = {
    warning: "text-warning-fg bg-warning-bg",
    success: "text-success-fg bg-success-bg",
    neutral: "text-black bg-pri dark:text-gray-100"
  };

  return (
    <motion.div
      className={`${colorMap[color]} px-3 py-2 fixed top-10 right-0 rounded-tl-lg rounded-bl-lg`}
      initial={{ translateX: "100%" }}
      animate={{ translateX: 0 }}
      exit={{ translateX: "100%" }}
      key="toast"
    >
      {message}
    </motion.div>
  );
}

interface ButtonCarouselProps {
  text: string;
  tab: number;
  Icon?: LucideIcon;
  activeTab: number;
  emblaApi: EmblaCarouselType | undefined;
}

export function ButtonCarousel({
  text,
  tab,
  Icon,
  activeTab,
  emblaApi
}: ButtonCarouselProps) {
  return (
    <button
      className={`flex-[0_0_auto] flex justify-center items-center gap-x-2 border-black ${activeTab === tab && "font-bold dark:border-pri border-pri border-white"} border-b-4 py-2 px-4 active:bg-white-trans text-sm`}
      onClick={() => emblaApi?.scrollTo(tab)}
    >
      {Icon && activeTab === tab && <Icon size={15} />}
      {text}
    </button>
  );
}
interface ProfileImgProps {
  profileImgUrl: string;
}

export function ProfileImg({ profileImgUrl }: ProfileImgProps) {
  return (
    <img
      className="flex-profile h-ssm rounded-full"
      src={profileImgUrl}
      alt=""
    />
  );
}

interface PostActionButtonProps {
  children: React.ReactNode;
  onClick: () => void;
}

export function PostActionButton({ children, onClick }: PostActionButtonProps) {
  return (
    <button
      onClick={() => onClick()}
      className="flex flex-1 items-center gap-x-1 text-post-action"
    >
      {children}
    </button>
  );
}

export function EditProfileClose() {
  const router = useRouter();

  return (
    <button className="pl-2 pr-6" onClick={() => router.back()}>
      <X />
    </button>
  );
}

export function CloseModal({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) router.back();
      }}

      className="fixed inset-0 z-50 bg-black/80"
    >
      {children}
    </div>
  );
}

export function EditProfileField({
  name,
  desc,
  value,
  onChange
}: {
  name: string;
  desc: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div className="flex flex-col">
      <div className="text-faint">{desc}</div>
      <input
        type="text"
        name={name}
        value={value}
        onChange={onChange}
        className="h-8 outline-none border-b-2 border-transparent focus:border-white-trans"
      />
    </div>
  );
}

interface InputUploader {
  name: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  ref?: RefObject<HTMLInputElement | null>;
}

export function InputUploader({ ref, name, onChange }: InputUploader) {
  return (
    <input
      ref={ref}
      name={name}
      type="file"
      className="absolute inset-0 opacity-0"
      onChange={onChange}
    />
  );
}

export function Pathname({ name }: { name: string }) {
  return <h1 className="font-bold text-lg">Notifications</h1>;
}

// Animation

export function AnimateCountWrap({ boolean, style, children }) {
  return (
    <div
      className={`relative flex items-center h-5 w-8 overflow-hidden ${boolean && style}`}
    >
      {children}
    </div>
  );
}

export function AnimateCount({
  count,
  boolean
}: {
  count: number;
  boolean: boolean;
}) {
  return (
    <AnimatePresence mode="popLayout">
      <motion.span
        key={count}
        initial={{ y: boolean ? 10 : -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: boolean ? -10 : 10, opacity: 0 }}
        transition={{ duration: 0.2 }}
        className={`absolute left-0`}
      >
        {count}
      </motion.span>
    </AnimatePresence>
  );
}

export function AnimateHeartSpring({ boolean, children }) {
  return (
    <motion.div
      key={boolean ? "liked" : "unliked"}
      initial={{ scale: 0.8 }}
      animate={{ scale: 1.1 }}
      whileTap={{ scale: 0.8 }}
      transition={{
        type: "spring",
        stiffness: 400,
        damping: 15,
        duration: 0.01
      }}
    >
      {children}
    </motion.div>
  );
}

// Post Card

export function PostCardFooter({
  post,
  postLikeMutation,
  repostMutation,
  bookmarkMutation,
  iconSize
}) {
  const liked = post.likes.length > 0;
  const reposted = post.reposts.length > 0;
  const bookmarked = post.bookmarks.length > 0;

  return (
    <div className="flex justify-between lg:max-w-125">
      <PostActionButton onClick={() => postLikeMutation.mutate()}>
        <MessageCircle size={iconSize} />
        <div>{post._count.comments}</div>
      </PostActionButton>

      <PostActionButton onClick={() => repostMutation.mutate()}>
        <Repeat2
          size={iconSize}
          className={`${reposted ? "stroke-repost" : "fill-transparent"}`}
        />
        <AnimateCountWrap boolean={reposted} style="text-repost">
          <AnimateCount count={post._count.reposts} boolean={reposted} />
        </AnimateCountWrap>
      </PostActionButton>

      <PostActionButton onClick={() => postLikeMutation.mutate()}>
        <AnimateHeartSpring boolean={liked}>
          <Heart
            size={iconSize}
            className={`${liked ? "fill-like stroke-like" : "fill-transparent"}`}
          />
        </AnimateHeartSpring>

        <AnimateCountWrap boolean={liked} style="text-like">
          <AnimateCount count={post._count.likes} boolean={liked} />
        </AnimateCountWrap>
      </PostActionButton>

      <PostActionButton onClick={() => bookmarkMutation.mutate()}>
        <Bookmark
          size={iconSize}
          className={`${bookmarked ? "stroke-pri fill-pri" : "fill-none"}`}
        />
        <AnimateCountWrap boolean={bookmarked} style="text-pri">
          <AnimateCount count={post._count.bookmarks} boolean={bookmarked} />
        </AnimateCountWrap>
      </PostActionButton>
    </div>
  );
}
