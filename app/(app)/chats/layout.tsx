import React from "react";
import { ChatsSection } from "../../components/ChatsSection";

export default function ChatsLayout({
  children,
  conversationOptions
}: {
  children: React.ReactNode;
  conversationOptions: React.ReactNode;
}) {
  return (
    <div className="flex-1 flex relative border-faint-lg h-dvh border px-4">
      <ChatsSection conversationOptions={conversationOptions} />

      {children}
    </div>
  );
}
