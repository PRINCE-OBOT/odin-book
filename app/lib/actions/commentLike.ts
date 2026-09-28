"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";
import { createNotification } from "./notification";
import { AppError } from "../error";

export type CommentLikeState = { success: boolean; error?: AppError };

interface Data {
  commentId: string;
  postId: string;
  to_id: string;
}

export async function createCommentLike(
  _prevState: null,
  { commentId, postId, to_id }: Data
): Promise<CommentLikeState> {
  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to like a comment.`);
  }

  const userId = session.user.id as string;

  try {
    const commentLike = await prisma.commentLike.create({
      data: {
        authorId: userId,
        commentId
      }
    });

    if (!commentLike) {
      throw new AppError(`Failed to create comment like.`);
    }

    const res = { success: true, commentLike, notification: {} };

    if (commentLike && to_id !== userId) {
      const notification = await createNotification({
        type: "COMMENT_LIKE",
        from_id: userId,
        to_id,
        commentId: commentId,
        postId
      });

      if (!notification) {
        throw new AppError(`Failed to create notification.`);
      }

      res.notification = notification;
    }

    return res;
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}

export async function getCommentLikes(_prevState: null, postId: string) {
  "use cache";

  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to get comment likes.`);
  }

  try {
    const commentLikes = await prisma.postLike.findMany({
      where: {
        authorId: session.user.id
      },
      include: {
        post: true
      }
    });

    return { success: true, commentLikes };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}

export async function undoCommentLike(
  _prevState: null,
  { commentId }: { commentId: string }
) {
  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to undo a commentLike.`);
  }

  const userId = session.user.id;

  try {
    const where = {
      AND: [
        {
          commentId,
          authorId: userId
        }
      ]
    };
    const isCommentLike = await prisma.commentLike.findMany({
      where
    });

    if (isCommentLike.length === 0) {
      throw new AppError("Failed deleting comment like");
    }

    const commentLike = await prisma.commentLike.deleteMany({ where });

    if (!commentLike) {
      throw new AppError("Failed to undo comment like");
    }

    return { success: true };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}
