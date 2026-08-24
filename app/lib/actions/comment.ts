"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";

export type CommentState = {};

export async function createComment(
  _prevState: null,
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
          authorId: session.user.id as string,
          postId,
          content: content as string
        }
      });

      // Update tag so on page reload the post get fresh comments from `getComments`
      updateTag(`comments-${postId}`);
      updateTag("for-you-post");

      return { success: true, comment };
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
            likes: true,
          }
        },
        // `Greater than 0` is equivalent to `current user already (commented | liked | reposted)`
        likes: {
          where: { authorId },
          select: { id: true }
        },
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
    // So when you get comments belonging to a post
    // `comments-post1` tag will return a fresh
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
