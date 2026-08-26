"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";

export type FollowState = {};

// Flow of message
// user send a message through websocket in the frontend 
// websocket create that message, 
// after successful creation, it send the message created to the frontend
export async function createMessage(
  _prevState: null,
  content: string,
  conversationId: string
): Promise<FollowState> {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: `${LOGGED_IN_MSG} to create message.` };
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

    updateTag(`messages-${conversationId}`);

    return { success: true, message };
  } catch (error) {
    console.error("Error creating message:", error);
    return { success: false, error: "Failed to create message." };
  }
}

export async function getMessages(_prevState: null, conversationId: string) {
  ("use cache");
  cacheTag(`messages-${conversationId}`);

  const session = await auth();
  if (!session?.user) {
    return { success: false, error: `${LOGGED_IN_MSG} to get messages.` };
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
    console.error("Failed getting messages", error);
    return {
      success: false,
      error: "Failed to get messages."
    };
  }
}

export async function deleteMessage(
  _prevState: null,
  messageId: string,
  conversationId: string
) {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: `${LOGGED_IN_MSG} to delete message.` };
  }

  try {
    await prisma.message.delete({
      where: {
        id: messageId
      }
    });

    updateTag(`messages-${conversationId}`);

    return { success: true };
  } catch (error) {
    console.error("Failed message comment", error);
    return {
      success: false,
      error: "Failed to message comment."
    };
  }
}
