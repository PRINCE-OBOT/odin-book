"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";
import { AppError } from "../error";
import { customAuth } from "@/app/utils/helper-server";

export type MessageState = {
  success: boolean;
  error?: AppError;
  message?: { id: string };
};

export interface MessageProps {
  conversationId: string;
  senderId: string;
  content: string;
  notSent?: string;
  createdAt: Date;
}

async function messageCreation({
  data,
  userId
}: {
  data: MessageProps;
  userId: string;
}) {
  const conversation = await prisma.conversation.findUnique({
    where: {
      id: data.conversationId
    },
    include: {
      participants: true
    }
  });

  conversation?.participants.forEach((participant) => {
    updateTag(`conversations-${participant?.userId}`);
  });

  updateTag(`conversation-${data.conversationId}`);

  return await prisma.message.create({ data });
}

export async function createMessage(
  _prevState: null,
  data: MessageProps
): Promise<MessageState> {
  try {
    const session = await customAuth("create message");

    const userId = session.user?.id;

    const message = await messageCreation({ data, userId });

    return { success: true, message };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error(`Something went wrong ${error}`);
  }
}

export async function getMessages(_prevState: null, conversationId: string) {
  "use cache";
  cacheTag(`conversation-${conversationId}`);

  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to get messages.`);
  }

  try {
    const messages = await prisma.message.findMany({
      where: {
        conversationId
      },
      include: {
        sender: true
      }
    });

    return { success: true, messages };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}

async function messageGet({
  userId,
  messageId
}: {
  userId: string;
  messageId: string;
}) {
  "use cache";
  cacheTag(`message-${messageId}`);

  return await prisma.message.findUnique({
    where: {
      id: messageId
    }
  });
}

export async function getMessage(_prevState: null, messageId: string) {
  try {
    const session = await customAuth("get message");

    const userId = session.user?.id;

    const message = messageGet({ messageId, userId });

    return { message, success: true };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}

export async function deleteMessage(_prevState: null, messageId: string) {
  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to delete message.`);
  }

  try {
    const message = await prisma.message.delete({
      where: {
        id: messageId
      }
    });

    if (!message) {
      throw new AppError("Failed to delete message");
    }

    updateTag(`message-${messageId}`);

    return { success: true };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}

/* 
>> Add later
1. Check the list in the ui the both users are just communicating for the first time,
   if so, create a conversation, use the conversation id derived, to create a message

   check if the link contain conversation id, if not create one and push to it
*/
