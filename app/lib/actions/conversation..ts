"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";
import { AppError } from "../error";

export type ConversationState = {
  success: boolean;
  error?: AppError;
  conversation?: { id: string };
};

interface UserId {
  userId: string;
}

export async function createConversation(
  _prevState: ConversationState | null,
  userIds: UserId[]
): Promise<ConversationState> {
  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to create a conversation.`);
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

    if (!conversation) {
      throw new AppError("Failed to create conversation");
    }

    updateTag(`conversations-${userId}`);

    return { success: true, conversation };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}

export async function getConversations(_prevState: null) {
  "use cache";

  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to get conversations.`);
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
              where: {
                NOT: {
                  userId
                }
              },

              include: {
                user: {
                  select: {
                    name: true,
                    username: true,
                    createdAt: true,
                    profileImgUrl: true,
                    _count: {
                      select: {
                        followers: true
                      }
                    }
                  }
                }
              }
            },
            messages: {
              orderBy: {
                createdAt: "desc"
              },
              take: 10
            }
          }
        }
      }
    });

    return { success: true, conversations };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}

export async function getConversation(
  _prevState: null,
  conversationId: string
) {
  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to get a conversation.`);
  }

  const userId = session.user.id as string;

  try {
    const conversation = await prisma.conversationParticipant.findFirst({
      where: {
        conversationId
      },
      include: {
        conversation: {
          include: {
            participants: {
              where: {
                NOT: {
                  userId
                }
              },
              include: {
                user: {
                  select: {
                    name: true,
                    username: true,
                    createdAt: true,
                    profileImgUrl: true,
                    _count: {
                      select: {
                        followers: true
                      }
                    }
                  }
                }
              }
            },
            messages: {
              orderBy: {
                createdAt: "desc"
              },
              take: 10
            }
          }
        }
      }
    });

    updateTag(`conversations-${userId}`);

    if (!conversation) {
      throw new AppError("Failed to get a conversation");
    }

    return { success: true, conversation };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}

export async function deleteConversation(
  _prevState: null,
  conversationId: string
) {
  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to delete a conversation.`);
  }

  const userId = session.user.id as string;

  try {
    const conversation = await prisma.conversation.delete({
      where: {
        id: conversationId
      }
    });

    updateTag(`conversations-${userId}`);

    if (!conversation) {
      throw new AppError("Failed to delete a conversation");
    }

    return { success: true };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}
