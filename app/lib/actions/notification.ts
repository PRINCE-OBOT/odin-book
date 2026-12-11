"use server";

import { customAuth } from "@/app/utils/helper-server";
import { cacheTag, revalidateTag, updateTag } from "next/cache";
import { AppError } from "../error";
import { prisma } from "../prisma";

export type NotificationState = {};

interface Notification {
  type: "COMMENT" | "COMMENT_LIKE" | "FOLLOW" | "POST_LIKE";
  from_id: string;
  to_id: string;
  postId?: string;
  commentId?: string;
}

async function notificationCreation({
  userId,
  data
}: {
  userId: string;
  data: Notification;
}) {
  await prisma.notification.create({
    data
  });

  await prisma.unseenNotificationCount.upsert({
    where: {
      userId: data.to_id
    },
    update: {
      count: {
        increment: 1
      }
    },
    create: {
      userId: data.to_id,
      count: 1
    }
  });

  updateTag(`unseen-notification-count-${data.to_id}`);
  revalidateTag(`notifications-${data.to_id}`, "max");
}

export async function createNotification(
  data: Notification
): Promise<NotificationState> {
  try {
    const session = await customAuth("create notification");

    const userId = session.user?.id;

    await notificationCreation({ userId, data });

    return { success: true };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error(`Something went wrong ${error}`);
  }
}

async function notificationGets({ userId }: { userId: string }) {
  "use cache";
  cacheTag(`notifications-${userId}`);

  const profile = {
    select: {
      id: true,
      name: true,
      bio: true,
      username: true,
      coverImgUrl: true,
      createdAt: true,
      profileImgUrl: true,
      email: true,
      passwordHash: true,
      emailVerified: true,
      image: true,
      _count: {
        select: {
          followers: true,
          followings: true
        }
      },
      followers: {
        where: { followingId: userId },
        select: { id: true }
      }
    }
  };

  return await prisma.notification.findMany({
    orderBy: {
      createdAt: "desc"
    },
    where: {
      to_id: userId
    },
    include: {
      post: {
        select: {
          id: true,
          caption: true,
          mediaUrl: true,
          authorId: true,
          createdAt: true,
          mediaType: true,
          author: profile,
          _count: {
            select: {
              comments: true,
              likes: true,
              reposts: true,
              bookmarks: true
            }
          },
          comments: {
            where: { authorId: userId },
            select: { id: true }
          },
          likes: {
            where: { authorId: userId },
            select: { id: true }
          },
          reposts: {
            where: { authorId: userId },
            select: { id: true }
          },
          bookmarks: {
            where: { authorId: userId },
            select: { id: true }
          }
        }
      },
      comment: {
        select: {
          id: true,
          authorId: true,
          content: true,
          createdAt: true,
          commentMediaUrl: true,
          commentMediaType: true,
          postId: true,
          author: true,
          _count: {
            select: {
              likes: true
            }
          },
          likes: {
            where: { authorId: userId },
            select: { id: true }
          }
        }
      },
      from: profile,
      to: profile
    }
  });
}

export async function getNotifications(_prevState: null) {
  try {
    const session = await customAuth("get notifications");

    const userId = session.user?.id;

    return { success: true, notifications: await notificationGets({ userId }) };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}
