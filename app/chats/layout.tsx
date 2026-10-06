import React from "react";
import { ChatsSection } from "../components/ChatsSection";

export default function ChatsLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex-1 flex h-dvh relative border-faint-lg border px-4">
      <ChatsSection />

      {children}
    </div>
  );
}
