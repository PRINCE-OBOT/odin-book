import React from "react";

export default function ConversationLayout({
  children,
  messageOptions
}: {
  children: React.ReactNode;
  messageOptions: React.ReactNode
}) {
  return (
    <div className="flex-1 flex relative max-lg:absolute inset-0 bg-white">
      {children}
      {messageOptions}
    </div>
  );
}
