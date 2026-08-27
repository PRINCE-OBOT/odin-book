"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";
import { incrementUnseenNotificationCount } from "./unseenNotificationCount";

export type NotificationState = {};

interface Data {
  from_id: string;
  to_id: string;
  type: "POST_LIKE" | "COMMENT_LIKE" | "COMMENT" | "FOLLOW";
  table: "POST" | "COMMENT" | "USER";
  rowId: string;
}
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
  data: Data
): Promise<NotificationState> {
  const session = await auth();
  if (!session?.user) {
    return {
      success: false,
      error: `${LOGGED_IN_MSG} to create notification.`
    };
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
    if (incrementSucceed) {
      // implement web socket updating of the UI here
    }

    return notification;
  } catch (error) {
    console.error("Error creating notification:", error);
    return { success: false, error: "Failed to create notification." };
  }
}

export async function getNotifications(_prevState: null) {
  ("use cache");

  const session = await auth();
  if (!session?.user) {
    return { success: false, error: `${LOGGED_IN_MSG} to get notifications.` };
  }

  const to_id = session.user.id;

  cacheTag(`notifications-${to_id}`);

  try {
    const notifications = await prisma.notification.findMany({
      orderBy: {
        createdAt: "asc"
      },
      where: {
        to_id
      }
    });

    return { success: true, notifications };
  } catch (error) {
    console.error("Failed getting notifications", error);
    return {
      success: false,
      error: "Failed to get notifications."
    };
  }
}
