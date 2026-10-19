"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";
import { AppError } from "../error";

export type MessageState = {
  success: boolean;
  error?: AppError;
  message?: { id: string };
};

interface DataProps {
  id?: string;
  conversationId: string;
  content: string;
  senderId: string;
}

export async function createMessage(
  _prevState: null,
  data: DataProps
): Promise<MessageState> {
  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to create message.`);
  }

  const userId = session.user.id as string;

  try {
    const message = await prisma.message.create({
      data
    });

    if (!message) {
      throw new AppError("Failed to create message");
    }

    updateTag(`message-${data.conversationId}`);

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

export async function getMessage(_prevState: null, messageId: string) {
  "use cache";

  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to get message.`);
  }

  cacheTag(`message-${messageId}`);

  try {
    const message = await prisma.message.findUnique({
      where: {
        id: messageId
      }
    });

    if (!message) {
      throw new AppError("Failed to get message");
    }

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
