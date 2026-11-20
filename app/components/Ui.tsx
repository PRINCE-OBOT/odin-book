"use client";

import React from "react";
import { AnimatePresence, motion } from "motion/react";

import { SvgIconProps } from "../utils/type";

import { X, type LucideIcon } from "lucide-react";
import type { ComponentType, Dispatch, RefObject, SetStateAction } from "react";
import type { EmblaCarouselType } from "embla-carousel";
import { useRouter } from "next/navigation";
import Image from "next/image";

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
      className="flex flex-1 items-center justify-center gap-x-2 text-nowrap text-white bg-black p-3 rounded-2xl"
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

  return (
    <>
      {" "}
      <span className={`${style[key || "faint"]}`}>•</span>{" "}
    </>
  );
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
  color: "error" | "success" | "neutral";
  id: string;
}

export function Toast({ id, message, color }: ToastProps) {
  const colorMap = {
    error: "bg-error text-warning",
    success: "text-success-fg bg-success-bg",
    neutral: "bg-pri text-black"
  };

  return (
    <motion.div
      className={`${colorMap[color]} px-4 py-2 text-sm fixed top-10 z-100 right-0 rounded-tl-lg rounded-bl-lg`}
      initial={{ translateX: "100%" }}
      animate={{ translateX: 0 }}
      exit={{ translateX: "100%" }}
      key={`${id}-toast`}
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
    <Image
      src={profileImgUrl}
      alt=""
      width={40}
      height={40}
      className="rounded-full min-h-10 max-h-10"
    />
  );
}

interface PostActionButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  buttonId: string;
  isLayoutAnimating: boolean;
}

export function PostActionButton({
  buttonId,
  children,
  onClick,
  isLayoutAnimating
}: PostActionButtonProps) {
  return (
    <button
      data-testid={buttonId}
      onClick={() => onClick && onClick()}
      className="flex flex-1 items-center gap-x-1 text-post-action"
      disabled={isLayoutAnimating}
    >
      {children}
    </button>
  );
}

export function EditProfileClose() {
  const router = useRouter();

  return (
    <button className="pl-2 pr-6" type="button" onClick={() => router.back()}>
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

      className="absolute inset-0 bg-white/80"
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
  value: string | null;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div className="flex flex-col">
      <div className="text-faint">{desc}</div>
      <input
        type="text"
        name={name}
        value={value || ""}
        onChange={onChange}
        className="h-8 outline-none border-b-2 border-faint"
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

export function Pathname({
  name,
  ProfileTrigger
}: {
  name: string;
  ProfileTrigger?: () => React.ReactNode;
}) {
  return (
    <div className="flex-1 grid grid-cols-[max-content_1fr]">
      {ProfileTrigger && <ProfileTrigger />}{" "}
      <h1 className="font-bold text-lg self-center text-center">{name}</h1>
    </div>
  );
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
  boolean,
  setIsLayoutAnimating
}: {
  count: number;
  boolean: boolean;
  setIsLayoutAnimating: Dispatch<SetStateAction<boolean>>;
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
        onAnimationStart={(def) => {
          setIsLayoutAnimating(true);
          if (def === "animate") {
            console.log(true, def);
          }
        }}
        onAnimationComplete={(def) => {
          setIsLayoutAnimating(false);
          if (def === "animate") {
            console.log(false, def);
          }
        }}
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

export function CloseBackdrop() {
  const router = useRouter();

  return (
    <div
      onClick={() => router.back()}
      className="absolute inset-0 backdrop-blur-md"
    ></div>
  );
}

export function Follow({ count, text }: FollowProps) {
  return (
    <div className="flex gap-x-2">
      <div className=" font-bold">{count}</div>
      <div className="text-faint">{text}</div>
    </div>
  );
}
