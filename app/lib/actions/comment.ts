"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";

export type CommentState = {} | null;


export async function createComment(
  _prevState: CommentState,
  postId: string,
  formData: FormData
): Promise<CommentState> {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: `${LOGGED_IN_MSG} to comment on post.` };
  }

  const content = formData.get("content");

  if (content) {
    try {
      const comment = await prisma.comment.create({
        data: {
          postId,
          content: content as string
        }
      });

      // Update tag so on page reload the post get fresh comments from `getComments`
      updateTag(`comments-${postId}`);

      return { success: true, comment };
    } catch (error) {
      console.error("Error creating comment:", error);
      return { success: false, error: "Failed to create comment." };
    }
  } else {
    return { success: false, error: "Content is required." };
  }
}

export async function getComments(_prevState: CommentState, postId: string) {
  ("use cache");
  cacheTag(`comments-${postId}`);

  const session = await auth();
  if (!session?.user) {
    return { success: false, error: `${LOGGED_IN_MSG} to get comments.` };
  }

  try {
    const comments = await prisma.comment.findMany({
      where: {
        postId
      }
    });

    return { success: true, comments };
  } catch (error) {
    console.error("Failed getting comments", error);
    return {
      success: false,
      error: "Failed to get comments."
    };
  }
}

export async function deleteComment(
  _prevState: CommentState,
  commentId: string,
  postId: string
) {
  const session = await auth();
  if (!session?.user) {
    return {
      success: false,
      error: "You must be logged in to delete a comment."
    };
  }

  try {
    await prisma.comment.delete({
      where: {
        id: commentId
      }
    });

    cacheTag(`comments-${postId}`);

    return { success: true };
  } catch (error) {
    console.error("Failed deleting comment", error);
    return {
      success: false,
      error: "Failed to deleting comment."
    };
  }
}
