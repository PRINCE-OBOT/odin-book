"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";

export type ConversationState = {};

interface UserId {
  userId: string;
}

export async function createConversation(
  _prevState: null,
  userIds: UserId[]
): Promise<ConversationState> {
  const session = await auth();
  if (!session?.user) {
    return {
      success: false,
      error: `${LOGGED_IN_MSG} to create a conversation.`
    };
  }

  const userId = session.user.id as string;

  try {
    const conversation = await prisma.conversation.create({
      data: {
        participants: {
          create: userIds
        }
      }
    });

    updateTag(`conversations-${userId}`);

    return { success: true, conversation };
  } catch (error) {
    console.error("Error creating conversation:", error);
    return { success: false, error: "Failed to create conversation." };
  }
}

export async function getConversations(_prevState: null) {
  ("use cache");

  const session = await auth();
  if (!session?.user) {
    return { success: false, error: `${LOGGED_IN_MSG} to get conversations.` };
  }

  const userId = session.user.id as string;

  cacheTag(`conversations-${userId}`);

  try {
    const conversations = await prisma.conversationParticipant.findMany({
      where: {
        userId
      },
      include: {
        conversation: {
          include: {
            participants: {
              include: {
                user: true
              }
            },
            messages: {
              orderBy: {
                createdAt: "desc"
              },
              take: 1
            }
          }
        }
      }
    });

    return { success: true, conversations };
  } catch (error) {
    console.error("Failed getting conversations", error);
    return {
      success: false,
      error: "Failed to get conversations."
    };
  }
}

export async function deleteConversation(
  _prevState: null,
  conversationId: string
) {
  const session = await auth();
  if (!session?.user) {
    return {
      success: false,
      error: `${LOGGED_IN_MSG} to create a conversation.`
    };
  }

  const userId = session.user.id as string;

  try {
    await prisma.conversation.delete({
      where: {
        id: conversationId
      }
    });

    updateTag(`conversations-${userId}`);

    return { success: true };
  } catch (error) {
    console.error("Failed deleting conversation", error);
    return {
      success: false,
      error: "Failed to deleting conversation."
    };
  }
}
