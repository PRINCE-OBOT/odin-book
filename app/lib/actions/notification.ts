"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";
import { incrementUnseenNotificationCount } from "./unseenNotificationCount";
import { NotificationProps } from "@/app/utils/type";
import { AppError } from "../error";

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

export async function createNotification(
  data: NotificationProps
): Promise<NotificationState> {
  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to create notification.`);
  }

  try {
    const notification = await prisma.notification.create({
      data
    });

    // if updateTag does not run here due to not called directly from a server function, lift it up the function
    updateTag(`notifications-${data.to_id}`);

    const incrementSucceed = (
      (await incrementUnseenNotificationCount({ userId: data.to_id })) as {
        success: boolean;
      }
    ).success;

    if (!incrementSucceed) {
      throw new AppError("Failed to increment unseen notification count");
    }
    // implement web socket updating of the UI of notification count after successful creating of notification count here

    return notification;
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}

export async function getNotifications(_prevState: null) {
  "use cache";

  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to get notifications.`);
  }

  const to_id = session.user.id;

  cacheTag(`notifications-${to_id}`);

  const profile = {
    select: {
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
        where: { followingId: to_id },
        select: { id: true }
      },
      posts: true
    }
  };

  try {
    const notifications = await prisma.notification.findMany({
      orderBy: {
        createdAt: "asc"
      },
      where: {
        to_id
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
                  where: { followingId: to_id },
                  select: { id: true }
                }
              }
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
            author: true
          }
        },
        from: profile,
        to: profile
      }
    });

    return { success: true, notifications };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}
