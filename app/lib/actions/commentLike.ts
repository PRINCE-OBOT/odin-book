"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";

export type CommentLikeState = {};

export async function createCommentLike(
  _prevState: null,
  commentId: string,
  postId: string
): Promise<CommentLikeState> {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: `${LOGGED_IN_MSG} to like a comment.` };
  }

  const authorId = session.user.id as string;

  try {
    const commentLike = await prisma.commentLike.create({
      data: {
        authorId,
        commentId
      }
    });

    updateTag(`comment-${commentId}`);
    updateTag(`commentLike-${postId}`);

    return { success: true, commentLike };
  } catch (error) {
    console.error("Error creating commentLike:", error);
    return { success: false, error: "Failed to create commentLike." };
  }
}

// the tag name is given base on where it is been gotten from.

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
