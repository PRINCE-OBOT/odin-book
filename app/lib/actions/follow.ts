"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";
import { createNotification } from "./notification";

export type FollowState = {};

interface Data {
  followingId: string;
}

export async function createFollow(
  _prevState: null,
  { followingId }: Data
): Promise<FollowState> {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: `${LOGGED_IN_MSG} to follow a user.` };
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

    if (follow) {
      const notification = await createNotification({
        type: "FOLLOW",
        from_id: userId,
        to_id: followingId,
        table: "USER",
        rowId: followingId
      });

      res.notification = notification;
    }

    return res;
  } catch (error) {
    console.error("Error creating follow:", error);
    return { success: false, error: "Failed to create follow." };
  }
}

export async function getFollowers(_prevState: null) {
  ("use cache");

  const session = await auth();
  if (!session?.user) {
    return {
      success: false,
      error: "You must be logged in to get a post."
    };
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
    console.error("Failed getting follower", error);
    return {
      success: false,
      error: "Failed to get follower."
    };
  }
}

export async function getFollowings(_prevState: null) {
  ("use cache");

  const session = await auth();
  if (!session?.user) {
    return {
      success: false,
      error: "You must be logged in to get a post."
    };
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
    console.error("Failed getting followings", error);
    return {
      success: false,
      error: "Failed to get followings."
    };
  }
}

export async function undoFollow(_prevState: null, followId: string) {
  const session = await auth();
  if (!session?.user) {
    return {
      success: false,
      error: "You must be logged in to delete a comment."
    };
  }

  const userId = session.user.id as string;
  cacheTag(`follow-${userId}`);

  try {
    await prisma.follow.delete({
      where: {
        id: followId
      }
    });

    updateTag(`follow-${userId}`);

    return { success: true };
  } catch (error) {
    console.error("Failed deleting follower", error);
    return {
      success: false,
      error: "Failed to deleting follower."
    };
  }
}

// user-a login in
// click on follow on user-b
// user-a becomes the follower
// appears as following for user-b

// later to load user-a following
// where id is your id, find followerId that is yours

// following - user-a follow user-b
// user-b should appear as following

// where followerId is me
// give me all the followingId

// user-a follow user-b
// then click the follow button again
// look for where user-a is the follower-id and delete
