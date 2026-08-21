"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";

export type RepostState = {} | null;

export async function createPostLike(
  _prevState: RepostState,
  postId: string
): Promise<RepostState> {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: `${LOGGED_IN_MSG} to like a post.` };
  }

  const authorId = session.user.id as string;

  try {
    const [postLike, post] = await prisma.$transaction([
      prisma.postLike.create({
        data: {
          authorId,
          postId
        }
      }),
      prisma.post.update({
        where: {
          id: postId
        },
        data: {
          likeCount: {
            increment: 1
          }
        }
      })
    ]);

    updateTag(`postLike-${authorId}`);

    return { success: true, postLike, post };
  } catch (error) {
    console.error("Error creating postLike:", error);
    return { success: false, error: "Failed to create postLike." };
  }
}

export async function getPostLikes(_prevState: RepostState) {
  ("use cache");

  const session = await auth();
  if (!session?.user) {
    return {
      success: false,
      error: `${LOGGED_IN_MSG} to get post likes.`
    };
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
    console.error("Failed getting postLikes", error);
    return {
      success: false,
      error: "Failed to get postLikes."
    };
  }
}

export async function undoPostLike(
  _prevState: RepostState,
  postLikeId: string,
  postId: string
) {
  const session = await auth();
  if (!session?.user) {
    return {
      success: false,
      error: `${LOGGED_IN_MSG} to undo a postLike.`
    };
  }

  try {
    await prisma.$transaction([
      prisma.postLike.delete({
        where: {
          id: postLikeId
        }
      }),
      prisma.post.update({
        where: {
          id: postId
        },
        data: {
          likeCount: {
            decrement: 1
          }
        }
      })
    ]);

    updateTag(`postLike-${session.user.id}`);

    return { success: true };
  } catch (error) {
    console.error("Failed to undo postLike", error);
    return {
      success: false,
      error: "Failed to undo postLike."
    };
  }
}
