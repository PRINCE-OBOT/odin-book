"use client";

import { DeleteIcon } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useRef } from "react";
import { useConversationMutation } from "../query-mutations/conversation-mutation";
import { AnimatePresence, motion } from "motion/react";

export function ConversationOptionsContent({
  conversationId
}: {
  conversationId: string;
}) {
  const router = useRouter();
  const optionsRef = useRef<HTMLDivElement | null>(null);
  const conversationMutation = useConversationMutation(conversationId);

  const chatCardY = useSearchParams().get("chatCardY");

  useEffect(() => {
    if (!optionsRef.current) return;

    optionsRef.current.style.top = `${chatCardY}px`;
  }, [optionsRef]);

  function handleDeleteConversation(e: React.MouseEvent<HTMLDivElement>) {
    e.stopPropagation();

    conversationMutation.mutate({ action: "delete" });
    router.back();
  }

  return (
    <div
      onClick={() => router.back()}
      className="absolute inset-0 flex flex-col bg-white/50 pointer-events-none"
    >
      <AnimatePresence>
        <motion.div
          initial={{ y: 40 }}
          animate={{ y: 0 }}
          exit={{ y: 40 }}
          ref={optionsRef}
          className={`flex-1 bg-black rounded-lg py-3 px-4 left-0 right-0 absolute max-w-60`}
        >
          <div
            onClick={handleDeleteConversation}
            className="grid grid-cols-[20px_max-content] gap-x-4 text-red-500 text-sm pointer-events-auto"
          >
            <DeleteIcon size={20} /> <div>Delete conversation</div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
