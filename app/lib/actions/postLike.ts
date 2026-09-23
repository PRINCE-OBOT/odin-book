"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";
import { createNotification } from "./notification";
import { AppError } from "../error";

export type PostLikeState = { success: boolean; error?: AppError };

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
    throw new AppError(`${LOGGED_IN_MSG} to like a post.`);
  }

  const userId = session.user.id as string;

  try {
    const isPostLike = await prisma.postLike.findMany({
      where: {
        authorId: userId
      }
    });

    if (isPostLike.length !== 0) {
      throw new AppError("Failed: post has already been liked");
    }

    const postLike = await prisma.postLike.create({
      data: {
        authorId: userId,
        postId
      }
    });

    if (!postLike) {
      throw new AppError("Failed to create post like");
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

      if (!notification) {
        throw new AppError("Failed to create notification");
      }

      res.notification = notification;
    }

    return res;
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong while creating a post like");
  }
}

export async function getPostLikes(_prevState: null) {
  "use cache";

  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to get post likes.`);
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
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong while getting bookmark");
  }
}

export async function undoPostLike(_prevState: null, postLikeId: string) {
  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to undo a postLike.`);
  }

  try {
    const isPostLike = await prisma.postLike.findMany({
      where: {
        id: postLikeId
      }
    });

    if (isPostLike.length === 0) {
      throw new AppError("Failed to undo post like");
    }

    const postLike = await prisma.postLike.delete({
      where: {
        id: postLikeId
      }
    });

    if (!postLike) {
      throw new AppError("Failed to undo the post like");
    }

    updateTag(`postLike-${session.user.id}`);

    return { success: true };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong while undoing post like");
  }
}
