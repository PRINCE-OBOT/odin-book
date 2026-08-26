"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";
import { createNotification } from "./notification";

export type CommentState = {};

interface Data {
  postId: string;
  to_id: string;
}

export async function createComment(
  _prevState: null,
  { postId, to_id }: Data,
  formData: FormData
): Promise<CommentState> {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: `${LOGGED_IN_MSG} to comment on post.` };
  }

  const content = formData.get("content");
  const userId = session.user.id as string;

  if (content) {
    try {
      const comment = await prisma.comment.create({
        data: {
          authorId: userId,
          postId,
          content: content as string
        }
      });

      const res = { success: true, comment, notification: {} };

      if (comment && to_id !== userId) {
        const notification = await createNotification({
          type: "COMMENT",
          from_id: userId,
          to_id,
          table: "COMMENT",
          rowId: comment.id
        });

        res.notification = notification;
      }

      // Update tag so on page reload the post get fresh comments from `getComments`
      updateTag(`comments-${postId}`);
      updateTag("for-you-post");

      return res;
    } catch (error) {
      console.error("Error creating comment:", error);
      return { success: false, error: "Failed to create comment." };
    }
  } else {
    return { success: false, error: "Content is required." };
  }
}

export async function getComment(_prevState: null, commentId: string) {
  ("use cache");
  cacheTag(`comment-${commentId}`);

  const session = await auth();
  if (!session?.user) {
    return {
      success: false,
      error: "You must be logged in to get a post."
    };
  }

  const authorId = session.user.id as string;

  try {
    const comment = await prisma.comment.findUnique({
      where: {
        id: commentId
      },
      include: {
        _count: {
          select: {
            likes: true
          }
        },
        // `Greater than 0` is equivalent to `current user already (commented | liked | reposted)`
        likes: {
          where: { authorId },
          select: { id: true }
        }
      }
    });

    return { success: true, comment };
  } catch (error) {
    console.error("Failed getting comment", error);
    return {
      success: false,
      error: "Failed to get comment."
    };
  }
}

export async function getComments(_prevState: null, postId: string) {
  ("use cache");
  cacheTag(`comments-${postId}`);

  const session = await auth();
  if (!session?.user) {
    return { success: false, error: `${LOGGED_IN_MSG} to get comments.` };
  }

  try {
    const comments = await prisma.comment.findMany({
      orderBy: {
        createdAt: "asc"
      },
      where: {
        postId
      },
      include: {
        _count: {
          select: {
            likes: true
          }
        },
        likes: {
          where: {
            authorId: session.user.id as string,
            select: {
              id: true
            }
          }
        }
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
  _prevState: null,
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

    // Why comments-`postId` as tag
    // Because, user click on post to get comments
    // So mutating a comment, should return fresh comments

    // e.g, By marking the `comments-post1` as stale
    // So when you click on that post, you get fresh comments belonging to that post
    updateTag(`comments-${postId}`);
    updateTag("for-you-post");

    return { success: true };
  } catch (error) {
    console.error("Failed deleting comment", error);
    return {
      success: false,
      error: "Failed to deleting comment."
    };
  }
}
