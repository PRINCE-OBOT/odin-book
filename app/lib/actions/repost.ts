"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";
import { Repost } from "@/app/utils/type";
import { AppError } from "../error";

export type RepostState = {
  success: boolean;
  error?: AppError;
  repost?: Repost | undefined;
};

export async function createRepost(
  _prevState: null,
  postId: string
): Promise<RepostState> {
  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to create a repost.`);
  }

  const userId = session.user.id as string;

  try {
    const where = {
      AND: [
        {
          postId,
          authorId: userId
        }
      ]
    };

    const isRepost = await prisma.repost.findMany({ where });

    if (isRepost.length !== 0) {
      throw new AppError("Failed: post has already been reposted");
    }

    const repost = await prisma.repost.create({
      data: {
        authorId: userId,
        postId
      }
    });

    if (!repost) {
      throw new AppError("Failed to create a repost");
    }

    updateTag(`repost-${userId}`);

    return { success: true, repost };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong while creating a repost");
  }
}

export async function getRepost(_prevState: null, repostId: string) {
  "use cache";
  cacheTag(`repost-${repostId}`);

  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to get a repost.`);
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
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong while getting a repost");
  }
}

export async function getReposts(_prevState: null) {
  "use cache";

  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to get reposts.`);
  }

  cacheTag(`repost-${session.user.id}`);

  try {
    const reposts = await prisma.repost.findMany({
      orderBy: {
        createdAt: "asc"
      },
      where: {
        authorId: session.user.id
      },
      include: {
        post: true
      }
    });

    return { success: true, reposts };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong while getting reposts");
  }
}

export async function undoRepost(_prevState: null, postId: string) {
  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to undo the repost.`);
  }

  const userId = session.user.id;

  try {
    const where = {
      AND: [
        {
          postId,
          authorId: userId
        }
      ]
    };

    const isRepost = await prisma.repost.findMany({ where });

    if (isRepost.length === 0) {
      throw new AppError("Failed: post to repost does not exist");
    }

    const repost = await prisma.repost.deleteMany({ where });

    if (!repost) {
      throw new AppError("Failed to delete repost");
    }

    updateTag(`reposts-${session.user.id}`);

    return { success: true };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong while deleting the repost");
  }
}
