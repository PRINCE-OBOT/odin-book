"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";
import { createNotification } from "./notification";

export type CommentLikeState = {};

interface Data {
  postId: string;
  commentId: string;
  to_id: string;
}

export async function createCommentLike(
  _prevState: null,
  { postId, commentId, to_id }: Data
): Promise<CommentLikeState> {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: `${LOGGED_IN_MSG} to like a comment.` };
  }

  const userId = session.user.id as string;

  try {
    const commentLike = await prisma.commentLike.create({
      data: {
        authorId: userId,
        commentId
      }
    });

    const res = { success: true, commentLike, notification: {} };

    if (commentLike && to_id !== userId) {
      const notification = await createNotification({
        type: "COMMENT_LIKE",
        from_id: userId,
        to_id,
        table: "COMMENT",
        rowId: commentId
      });

      res.notification = notification;
    }

    updateTag(`comment-${commentId}`);
    updateTag(`commentLike-${postId}`);

    return res;
  } catch (error) {
    console.error("Error creating commentLike:", error);
    return { success: false, error: "Failed to create commentLike." };
  }
}

export async function getCommentLikes(_prevState: null, postId: string) {
  ("use cache");

  const session = await auth();
  if (!session?.user) {
    return {
      success: false,
      error: `${LOGGED_IN_MSG} to get post likes.`
    };
  }

  cacheTag(`commentLike-${postId}`);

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
    console.error("Failed getting commentLikes", error);
    return {
      success: false,
      error: "Failed to get commentLikes."
    };
  }
}

export async function undoCommentLike(
  _prevState: null,
  commentLikeId: string,
  tag: { postId: string; commentId: string }
) {
  const session = await auth();
  if (!session?.user) {
    return {
      success: false,
      error: `${LOGGED_IN_MSG} to undo a commentLike.`
    };
  }

  try {
    await prisma.commentLike.delete({
      where: {
        id: commentLikeId
      }
    });

    updateTag(`comment-${tag.commentId}`);
    updateTag(`commentLike-${tag.postId}`);

    return { success: true };
  } catch (error) {
    console.error("Failed to undo commentLike", error);
    return {
      success: false,
      error: "Failed to undo commentLike."
    };
  }
}
