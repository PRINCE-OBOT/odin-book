"use client";

import { Delete } from "lucide-react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { queryMessage } from "../hooks-server";
import { useContext } from "react";
import { AuthContext } from "../utils/helper";
import { useConversationMutation } from "../query-mutations/conversation-mutation";

export function MessageOptionsContent({ messageId }: { messageId: string }) {
  const userObj = useContext(AuthContext);
  if (!userObj) return;
  const user = userObj.user;

  const messageMutation = useConversationMutation("", messageId);
  const { data } = queryMessage({ messageId });

  const router = useRouter();

  if (!data) return;

  const isUserMe = data.senderId === user.id;

  const msgBg = {
    true: "self-end bg-pri text-white",
    false: "bg-black self-start text-white"
  };

  const msgAlign = {
    true: "self-end",
    false: "self-start"
  };

  function handleDeleteMessage(e: React.MouseEvent<HTMLDivElement>) {
    messageMutation.mutate({ action: "delete" });
    router.back();
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 40 }}
        animate={{ y: 0 }}
        exit={{ y: 40 }}
        className="absolute bottom-60 left-0 right-0 flex flex-col pointer-events-none"
      >
        <div className={`${msgAlign[`${isUserMe}`]} flex flex-col gap-y-2`}>
          <div
            className={`${msgBg[`${isUserMe}`]} relative p-2 rounded-lg max-w-3xs flex-1`}
          >
            {data.content}
          </div>

          <div className="max-w-fit bg-gray-700 rounded-lg py-2 px-3 pointer-events-auto">
            <div
              onClick={handleDeleteMessage}
              className="grid grid-cols-[max-content_20px] gap-x-4 text-red-500 text-sm font-bold cursor-pointer"
            >
              <div>Delete for all</div> <Delete />
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
