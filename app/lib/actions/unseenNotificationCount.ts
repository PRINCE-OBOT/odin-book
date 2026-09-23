"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";
import { AppError } from "../error";

export type UnseenNotificationState = {};

// next feat: notification count

// get unseen notification count
// user perform an action
// increment the count of the unseenNotificationcount
// send plus one to the user
// user update the ui with plus one
// when the user finally click on the notification bell,
// it reset the unseenNotificationCount count to 0
// and return  the zero to update the ui notification count

export async function incrementUnseenNotificationCount({
  userId
}: {
  userId: string;
}): Promise<UnseenNotificationState> {
  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to increment unseen notification.`);
  }

  try {
    const unseenNotificationCount = await prisma.unseenNotificationCount.upsert(
      {
        where: {
          userId
        },
        update: {
          count: {
            increment: 1
          }
        },
        create: {
          userId,
          count: 1
        }
      }
    );

    if (!unseenNotificationCount) {
      throw new AppError(`Failed to increment unseen notification count.`);
    }

    updateTag(`UnseenNotification-${userId}`);
    return { success: true, unseenNotificationCount };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error(
      "Something went wrong while incrementing unseen notification count"
    );
  }
}

export async function getUnseenNotificationCount(): Promise<UnseenNotificationState> {
  "use cache";

  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to get unseen notification.`);
  }

  const userId = session.user.id as string;

  cacheTag(`UnseenNotification-${userId}`);

  try {
    const unseenNotificationCount =
      (await prisma.unseenNotificationCount.findUnique({
        where: {
          userId
        }
      })) || { count: 0 };

    return { success: true, unseenNotificationCount };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}

export async function resetUnseenNotificationCount(): Promise<UnseenNotificationState> {
  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to reset unseen notification.`);
  }

  const userId = session.user?.id as string;

  try {
    const unseenNotificationCount = await prisma.unseenNotificationCount.upsert(
      {
        where: {
          userId
        },
        update: {
          count: 0
        },
        create: {
          userId,
          count: 0
        }
      }
    );

    updateTag(`UnseenNotification-${userId}`);
    return { success: true, unseenNotificationCount };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong when resetting unseen notification");
  }
}
