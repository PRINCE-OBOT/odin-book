"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, revalidateTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";
import { createNotification } from "./notification";
import { AppError } from "../error";
import { customAuth } from "@/app/utils/helper-server";

export type FollowState = { success: boolean; error?: AppError };

interface Data {
  followerId: string;
}

async function followCreation(followerId: string, userId: string) {
  const follows = await prisma.follow.findMany({
    where: {
      AND: [
        {
          followingId: userId
        },
        { followerId }
      ]
    }
  });

  if (follows.length !== 0) return;

  await prisma.follow.create({
    data: {
      followerId,
      followingId: userId
    }
  });

  await createNotification({
    type: "FOLLOW",
    from_id: userId,
    to_id: followerId
  });

  updateTag(`profile-${userId}`);
  updateTag(`followings-${userId}`);
  updateTag(`notifications-${followerId}`);
}

export async function createFollow(
  _prevState: null | FollowState,
  { followerId }: Data
): Promise<FollowState> {
  try {
    const session = await customAuth("create follow");

    const userId = session.user?.id;

    await followCreation(followerId, userId);

    return { success: true };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}

async function followersGet(userId: string) {
  "use cache";
  cacheTag(`followers-${userId}`);

  return await prisma.follow.findMany({
    where: {
      followingId: userId
    }
  });
}

export async function getFollowers(_prevState: null) {
  try {
    const session = await customAuth("get followers");

    const userId = session.user?.id;

    const followers = await followersGet(userId);

    return { success: true, followers };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}

async function followingsGet(userId: string) {
  "use cache";
  cacheTag(`followings-${userId}`);

  return await prisma.follow.findMany({
    where: {
      followerId: userId
    }
  });
}

export async function getFollowings(_prevState: null) {
  try {
    const session = await customAuth("create post like");

    const userId = session.user?.id;

    const followings = await followingsGet(userId);

    return { success: true, followings };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}

async function followUndo(followerId: string, userId: string) {
  const where = {
    AND: [
      {
        followingId: userId
      },
      { followerId }
    ]
  };

  const follows = await prisma.follow.findMany({
    where
  });

  if (follows.length === 0) return;

  await prisma.follow.deleteMany({
    where: {
      AND: [
        {
          followingId: userId
        },
        { followerId }
      ]
    }
  });

  updateTag(`followings-${userId}`);
  updateTag(`profile-${userId}`);

  updateTag(`profile-${followerId}`);
}

export async function undoFollow(
  _prevState: null | FollowState,
  followerId: string
) {
  try {
    const session = await customAuth("create post like");

    const userId = session.user?.id;

    await followUndo(followerId, userId);

    return { success: true };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}
