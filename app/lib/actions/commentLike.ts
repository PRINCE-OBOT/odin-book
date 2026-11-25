"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";
import { createNotification } from "./notification";
import { AppError } from "../error";
import { customAuth } from "@/app/utils/helper-server";

export type CommentLikeState = { success: boolean; error?: AppError };

interface Data {
  commentId: string;
  to_id: string;
  postId: string;
}

async function commentLikeCreation({
  commentId,
  userId,
  to_id,
  postId
}: {
  commentId: string;
  userId: string;
  to_id: string;
  postId: string;
}) {
  const isCommentLike = await prisma.commentLike.findMany({
    where: {
      AND: [
        {
          authorId: userId,
          commentId
        }
      ]
    }
  });

  if (isCommentLike.length !== 0) return;

  await prisma.commentLike.create({
    data: {
      authorId: userId,
      commentId
    }
  });

  if (to_id !== userId) {
    await createNotification({
      type: "COMMENT_LIKE",
      from_id: userId,
      to_id,
      commentId,
      postId
    });
  }

  updateTag(`comments-${postId}`);
  updateTag(`notifications-${to_id}`);
}

export async function createCommentLike(
  _prevState: null,
  { commentId, to_id, postId }: Data
): Promise<CommentLikeState> {
  try {
    const session = await customAuth("create comment like");

    const userId = session.user?.id;

    await commentLikeCreation({ commentId, userId, to_id, postId });

    return { success: true };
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

async function commentLikeUndo({
  commentId,
  userId,
  postId
}: {
  commentId: string;
  userId: string;
  postId: string;
}) {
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

  if (isCommentLike.length === 0) return;

  await prisma.commentLike.deleteMany({ where });

  updateTag(`comments-${postId}`);
}

export async function undoCommentLike(
  _prevState: null,
  { commentId, postId }: { commentId: string; postId: string }
) {
  try {
    const session = await customAuth("undo comment like");

    const userId = session.user?.id;

    await commentLikeUndo({ commentId, userId, postId });

    return { success: true };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}
