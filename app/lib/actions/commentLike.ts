"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";

export type CommentLikeState = {};

export async function createCommentLike(
  _prevState: null,
  commentId: string
): Promise<CommentLikeState> {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: `${LOGGED_IN_MSG} to like a comment.` };
  }

  const authorId = session.user.id as string;

  try {
    const [commentLike, comment] = await prisma.$transaction([
      prisma.commentLike.create({
        data: {
          authorId,
          commentId
        }
      }),
      prisma.comment.update({
        where: {
          id: commentId
        },
        data: {
          likeCount: {
            increment: 1
          }
        }
      })
    ]);

    updateTag(`commentLike-${authorId}`);

    return { success: true, commentLike, comment };
  } catch (error) {
    console.error("Error creating commentLike:", error);
    return { success: false, error: "Failed to create commentLike." };
  }
}

export async function undoCommentLike(
  _prevState: null,
  postLikeId: string,
  commentId: string
) {
  const session = await auth();
  if (!session?.user) {
    return {
      success: false,
      error: `${LOGGED_IN_MSG} to undo a commentLike.`
    };
  }

  try {
    await prisma.$transaction([
      prisma.commentLike.delete({
        where: {
          id: postLikeId
        }
      }),
      prisma.post.update({
        where: {
          id: commentId
        },
        data: {
          likeCount: {
            decrement: 1
          }
        }
      })
    ]);

    updateTag(`commentLike-${session.user.id}`);

    return { success: true };
  } catch (error) {
    console.error("Failed to undo commentLike", error);
    return {
      success: false,
      error: "Failed to undo commentLike."
    };
  }
}
