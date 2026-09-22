"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";
import { createNotification } from "./notification";

export type PostLikeState = { success: boolean; error?: string };

interface Data {
  postId: string;
  to_id: string;
}

export async function createPostLike(
  _prevState: null,
  { postId, to_id }: Data
): Promise<PostLikeState> {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: `${LOGGED_IN_MSG} to like a post.` };
  }

  const userId = session.user.id as string;

  try {
    const isPostLike = await prisma.postLike.findMany({
      where: {
        authorId: userId
      }
    });

    let postLike;
    if (isPostLike.length < 1) {
      postLike = await prisma.postLike.create({
        data: {
          authorId: userId,
          postId
        }
      });
    }

    updateTag(`postLike-${userId}`);

    const res = { success: true, postLike, notification: {} };

    if (postLike && to_id !== userId) {
      const notification = await createNotification({
        type: "POST_LIKE",
        from_id: userId,
        to_id,
        postId: postId
      });

      res.notification = notification;
    }

    return res;
  } catch (error) {
    console.error("Error creating postLike:", error);
    return { success: false, error: "Failed to create postLike." };
  }
}

export async function getPostLikes(_prevState: null) {
  "use cache";

  const session = await auth();
  if (!session?.user) {
    return {
      success: false,
      error: `${LOGGED_IN_MSG} to get post likes.`
    };
  }

  cacheTag(`postLike-${session.user.id}`);

  try {
    const postLikes = await prisma.postLike.findMany({
      where: {
        authorId: session.user.id
      },
      include: {
        post: true
      }
    });

    return { success: true, postLikes };
  } catch (error) {
    console.error("Failed getting postLikes", error);
    return {
      success: false,
      error: "Failed to get postLikes."
    };
  }
}

export async function undoPostLike(_prevState: null, postLikeId: string) {
  const session = await auth();
  if (!session?.user) {
    return {
      success: false,
      error: `${LOGGED_IN_MSG} to undo a postLike.`
    };
  }

  try {
    const isPostLike = await prisma.postLike.findMany({
      where: {
        id: postLikeId
      }
    });

    if (isPostLike) {
      await prisma.postLike.delete({
        where: {
          id: postLikeId
        }
      });
    }

    updateTag(`postLike-${session.user.id}`);

    return { success: true };
  } catch (error) {
    console.error("Failed to undo postLike", error);
    return {
      success: false,
      error: "Failed to undo postLike."
    };
  }
}
