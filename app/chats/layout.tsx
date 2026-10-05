import React from "react";
import { ChatsSection } from "../components/ChatsSection";

export default function ChatsLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <div>
      <ChatsSection />
      {children && children}
    </div>
  );
}
