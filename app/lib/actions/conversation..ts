"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";
import { AppError } from "../error";
import { customAuth } from "@/app/utils/helper-server";

export type ConversationState = {
  success: boolean;
  error?: AppError;
  conversation?: { id: string };
};

async function conversationCreation({
  userId,
  profileId
}: {
  userId: string;
  profileId: string;
}) {
  updateTag(`conversations-${userId}`);

  return await prisma.conversation.create({
    data: {
      participants: {
        create: [{ userId }, { userId: profileId }]
      }
    }
  });
}

export async function createConversation(
  _prevState: ConversationState | null,
  profileId: string
): Promise<ConversationState> {
  try {
    const session = await customAuth("get posts liked me");

    const userId = session.user?.id;

    const conversation = await conversationCreation({ userId, profileId });

    return { success: true, conversation };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error(`Something went wrong ${error}`);
  }
}

async function conversationGets({ userId }: { userId: string }) {
  "use cache";
  cacheTag(`conversations-${userId}`);

  return await prisma.conversationParticipant.findMany({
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
}
export async function getConversations(_prevState: null) {
  try {
    const session = await customAuth("get posts liked me");

    const userId = session.user?.id;

    const conversations = await conversationGets({ userId });

    return { success: true, conversations };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}

async function conversationGet({
  conversationId,
  userId
}: {
  conversationId: string;
  userId: string;
}) {
  "use cache";
  cacheTag(`conversation-${conversationId}`);

  return await prisma.conversationParticipant.findFirst({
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
              createdAt: "asc"
            }
          }
        }
      }
    }
  });
}

export async function getConversation(
  _prevState: null,
  conversationId: string
) {
  try {
    const session = await customAuth("get conversation");

    const userId = session.user?.id;

    const conversation = await conversationGet({ conversationId, userId });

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
