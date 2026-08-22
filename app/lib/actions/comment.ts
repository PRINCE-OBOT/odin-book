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
      const [comment, post] = await prisma.$transaction([
        prisma.comment.create({
          data: {
            postId,
            content: content as string
          }
        }),
        prisma.post.update({
          where: {
            id: postId
          },
          data: {
            commentCount: {
              increment: 1
            }
          }
        })
      ]);

      // Update tag so on page reload the post get fresh comments from `getComments`
      updateTag(`comments-${postId}`);

      return { success: true, comment, post };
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
    const [, post] = await prisma.$transaction([
      prisma.comment.delete({
        where: {
          id: commentId
        }
      }),
      prisma.post.update({
        where: {
          id: postId
        },
        data: {
          commentCount: {
            decrement: 1
          }
        }
      })
    ]);

    cacheTag(`comments-${postId}`);

    return { success: true, post };
  } catch (error) {
    console.error("Failed deleting comment", error);
    return {
      success: false,
      error: "Failed to deleting comment."
    };
  }
}
