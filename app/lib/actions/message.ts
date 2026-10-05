"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";
import { AppError } from "../error";

export type FollowState = {};

// create message get run by socket.io
export async function createMessage(
  content: string,
  conversationId: string
): Promise<FollowState> {
  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to create message.`);
  }

  const senderId = session.user.id as string;

  try {
    const message = await prisma.message.create({
      data: {
        senderId,
        conversationId,
        content
      }
    });

    if (!message) {
      throw new AppError("Failed to create message");
    }

    updateTag(`messages-${conversationId}`);

    return { success: true, message };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}

export async function getMessages(_prevState: null, conversationId: string) {
  "use cache";
  cacheTag(`messages-${conversationId}`);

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

export async function deleteMessage(
  _prevState: null,
  messageId: string,
  conversationId: string
) {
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
      throw new AppError("Failed to delete bookmark");
    }

    updateTag(`messages-${conversationId}`);

    return { success: true };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}


/* 
Check the list in the ui the both users are just communicating for the first time,
if so, create a conversation, use the conversation id derived, to create a message
*/

