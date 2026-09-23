"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";
import { createNotification } from "./notification";
import { AppError } from "../error";

export type FollowState = {};

interface Data {
  followingId: string;
}

export async function createFollow(
  _prevState: null | FollowState,
  { followingId }: Data
): Promise<FollowState> {
  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to follow a user.`);
  }

  const userId = session.user.id as string;

  try {
    const follow = await prisma.follow.create({
      data: {
        followerId: userId,
        followingId
      }
    });

    updateTag(`follow-${userId}`);

    const res = { success: true, follow, notification: {} };

    if (!follow) {
      throw new AppError("Failed to follow");
    }

    const notification = await createNotification({
      type: "FOLLOW",
      from_id: userId,
      to_id: followingId
    });

    if (!notification) {
      throw new AppError("Failed to create notification");
    }

    res.notification = notification;

    return res;
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}

export async function getFollowers(_prevState: null) {
  "use cache";

  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to get followers.`);
  }

  const followingId = session.user.id as string;
  cacheTag(`follow-${followingId}`);

  try {
    const followers = await prisma.follow.findMany({
      where: {
        followingId
      }
    });

    return { success: true, followers };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}

export async function getFollowings(_prevState: null) {
  "use cache";

  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to get following.`);
  }

  const followerId = session.user.id as string;
  cacheTag(`follow-${followerId}`);

  try {
    const followings = await prisma.follow.findMany({
      where: {
        followerId
      }
    });

    return { success: true, followings };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}

export async function undoFollow(
  _prevState: null | FollowState,
  followId: string
) {
  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to delete a comment.`);
  }

  const userId = session.user.id as string;
  cacheTag(`follow-${userId}`);

  try {
    const follow = await prisma.follow.delete({
      where: {
        id: followId
      }
    });

    if (!follow) {
      throw new AppError("Failed to undo follow");
    }

    updateTag(`follow-${userId}`);

    return { success: true };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}
