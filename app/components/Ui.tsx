"use client";

import type { LucideIcon } from "lucide-react";
import type { ComponentType } from "react";
import { GithubIconProps } from "../utils/type";

interface ButtonProps {
  CustomIcon?: ComponentType<GithubIconProps>;
  Icon?: LucideIcon;
  text: string;
}

export function Button({ Icon, CustomIcon, text }: ButtonProps) {
  return (
    <button className="flex flex-1 items-center justify-center gap-x-2 text-nowrap dark:text-black dark:bg-white p-3 rounded-2xl">
      {Icon && <Icon />}
      {CustomIcon && (
        <CustomIcon width={20} theme="fill-white dark:fill-black" />
      )}
      {text}
    </button>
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
  placeholder: string;
}

export function Input({ placeholder }: InputProps) {
  return (
    <input
      type="text"
      placeholder={placeholder}
      className="flex-1 min-h-14 border-1 border-gray-500 rounded-lg h-12 px-2"
    />
  );
}

export function Period() {
  return <div>•</div>;
}
