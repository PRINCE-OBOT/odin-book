"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";

export type PostLikeState = {};

export async function createPostLike(
  _prevState: null,
  postId: string
): Promise<PostLikeState> {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: `${LOGGED_IN_MSG} to like a post.` };
  }

  const authorId = session.user.id as string;

  try {
    const postLike = await prisma.postLike.create({
      data: {
        authorId,
        postId
      }
    });

    updateTag(`postLike-${authorId}`);

    return { success: true, postLike };
  } catch (error) {
    console.error("Error creating postLike:", error);
    return { success: false, error: "Failed to create postLike." };
  }
}

export async function getPostLikes(_prevState: null) {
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
  _prevState: null,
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
    await prisma.postLike.delete({
      where: {
        id: postLikeId
      }
    });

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
