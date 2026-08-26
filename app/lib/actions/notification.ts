"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";

export type NotificationState = {};

interface Data {
  from_id: string;
  to_id: string;
  type: "POST_LIKE" | "COMMENT_LIKE" | "COMMENT";
  table: "POST" | "COMMENT";
  rowId: string;
}
// user click on like post
// create a notification
// check through user that it has receive the notification
export async function createNotification(
  _prevState: null,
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

    updateTag(`notifications-${data.to_id}`);

    return { success: true, notification };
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
