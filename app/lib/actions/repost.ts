"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";

export type RepostState = {} | null;

export async function createRepost(
  _prevState: RepostState,
  postId: string
): Promise<RepostState> {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: `${LOGGED_IN_MSG} to create a repost.` };
  }

  const authorId = session.user.id as string;

  try {
    const [repost, post] = await prisma.$transaction([
      prisma.repost.create({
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
          repostCount: {
            increment: 1
          }
        }
      })
    ]);

    updateTag(`repost-${authorId}`);

    return { success: true, repost, post };
  } catch (error) {
    console.error("Error creating repost:", error);
    return { success: false, error: "Failed to create repost." };
  }
}

export async function getRepost(_prevState: RepostState, repostId: string) {
  ("use cache");
  cacheTag(`repost-${repostId}`);

  const session = await auth();
  if (!session?.user) {
    return {
      success: false,
      error: `${LOGGED_IN_MSG} to get a repost.`
    };
  }

  try {
    const repost = await prisma.repost.findUnique({
      where: {
        id: repostId
      },
      include: {
        post: true
      }
    });

    return { success: true, repost };
  } catch (error) {
    console.error("Failed getting repost", error);
    return {
      success: false,
      error: "Failed to get repost."
    };
  }
}

export async function getReposts(_prevState: RepostState) {
  ("use cache");

  const session = await auth();
  if (!session?.user) {
    return {
      success: false,
      error: `${LOGGED_IN_MSG} to get reposts.`
    };
  }

  cacheTag(`repost-${session.user.id}`);

  try {
    const reposts = await prisma.repost.findMany({
      where: {
        authorId: session.user.id
      },
      include: {
        post: true
      }
    });

    return { success: true, reposts };
  } catch (error) {
    console.error("Failed getting reposts", error);
    return {
      success: false,
      error: "Failed to get reposts."
    };
  }
}

export async function undoRepost(
  _prevState: RepostState,
  repostId: string,
  postId: string
) {
  const session = await auth();
  if (!session?.user) {
    return {
      success: false,
      error: `${LOGGED_IN_MSG} to delete a repost.`
    };
  }

  try {
    const [, post] = await prisma.$transaction([
      prisma.repost.delete({
        where: {
          id: repostId
        }
      }),
      prisma.post.update({
        where: {
          id: postId
        },
        data: {
          repostCount: {
            decrement: 1
          }
        }
      })
    ]);

    updateTag(`reposts-${session.user.id}`);

    return { success: true, post };
  } catch (error) {
    console.error("Failed deleting repost", error);
    return {
      success: false,
      error: "Failed to deleting repost."
    };
  }
}
