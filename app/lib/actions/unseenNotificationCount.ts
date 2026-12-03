"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";
import { AppError } from "../error";
import { customAuth } from "@/app/utils/helper-server";
import { unseenNotificationCountProps } from "@/app/tests/backend/notification.test";

export type UnseenNotificationState = {
  success: boolean;
  error?: AppError;
  unseenNotificationCount?: { count: number };
};

// next feat: notification count

// get unseen notification count
// user perform an action
// increment the count of the unseenNotificationcount
// send plus one to the user
// user update the ui with plus one
// when the user finally click on the notification bell,
// it reset the unseenNotificationCount count to 0
// and return  the zero to update the ui notification count

// DELETE THIS SERVER FUNCTION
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

async function unseenNotificationCountGet({ userId }: { userId: string }) {
  "use cache";
  cacheTag(`unseen-notification-count-${userId}`);

  return (
    (await prisma.unseenNotificationCount.findUnique({
      where: {
        userId
      }
    })) || { count: 0 }
  );
}

export async function getUnseenNotificationCount(): Promise<UnseenNotificationState> {
  try {
    const session = await customAuth("get unseen notification count");

    const userId = session.user?.id;

    return {
      success: true,
      unseenNotificationCount: await unseenNotificationCountGet({ userId })
    };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}

async function unseenNotificationCountReset({ userId }: { userId: string }) {
  
  await prisma.unseenNotificationCount.upsert({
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
  });
  
  updateTag(`unseen-notification-count-${userId}`);
  updateTag(`notifications-${userId}`);
}

export async function resetUnseenNotificationCount(): Promise<UnseenNotificationState> {
  try {
    const session = await customAuth("reset notification count");

    const userId = session.user?.id;

    await unseenNotificationCountReset({ userId });

    return { success: true };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error(`Something went wrong when resetting unseen notification ${error}`);
  }
}
