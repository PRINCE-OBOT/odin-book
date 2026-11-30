"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, revalidateTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";
import { incrementUnseenNotificationCount } from "./unseenNotificationCount";
import { NotificationProps, PostLike } from "@/app/utils/type";
import { AppError } from "../error";
import { customAuth } from "@/app/utils/helper-server";

export type NotificationState = {};

// next feat: notification count

// get unseen notification count
// user perform an action
// increment the count of the unseenNotificationcount
// send plus one to the user
// user update the ui with plus one
// when the user finally click on the notification bell,
// it reset the unseenNotification count to 0
// and return  the zero to update the ui notification count
async function notificationCreation({
  userId,
  data
}: {
  userId: string;
  data: NotificationProps;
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
  data: NotificationProps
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
          author: {
            select: {
              name: true,
              username: true,
              profileImgUrl: true,
              followers: {
                where: { followingId: userId },
                select: { id: true }
              }
            }
          },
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
