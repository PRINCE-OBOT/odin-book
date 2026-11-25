"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, revalidateTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";
import { Repost } from "@/app/utils/type";
import { AppError } from "../error";
import { customAuth } from "@/app/utils/helper-server";

export type RepostState = {
  success: boolean;
  error?: AppError;
  repost?: Repost | undefined;
};

async function repostCreation({
  postId,
  userId,
  profileId
}: {
  postId: string;
  userId: string;
  profileId: string;
}) {
  const where = {
    AND: [
      {
        postId,
        authorId: userId
      }
    ]
  };

  const reposts = await prisma.repost.findMany({ where });

  if (reposts.length !== 0) return;

  await prisma.repost.create({
    data: {
      authorId: userId,
      postId
    }
  });

  updateTag(`reposts-${userId}`);
  updateTag(`repost-${postId}`);
  updateTag(`posts-${userId}`);
  updateTag(`posts`);
  updateTag(`bookmarks-${userId}`);

  updateTag(`posts-liked-by-me-${profileId}`);
  updateTag(`posts-reposted-by-me-${profileId}`);
  updateTag(`posts-replied-by-me-${profileId}`);

  if (profileId === userId) return;

  revalidateTag(`posts-reposted-by-me-${userId}`, "max");
}

export async function createRepost(
  _prevState: null,
  { postId, profileId }: { postId: string; profileId: string }
): Promise<RepostState> {
  try {
    const session = await customAuth("create repost");

    const userId = session.user?.id;

    await repostCreation({ postId, userId, profileId });

    return { success: true };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error(`Something went wrong while creating a repost ${error}`);
  }
}

async function repostGet(repostId: string, userId: string) {
  "use cache";
  cacheTag(`repost-${userId}`);

  return await prisma.repost.findUnique({
    where: {
      id: repostId
    },
    include: {
      post: true
    }
  });
}

export async function getRepost(_prevState: null, repostId: string) {
  try {
    const session = await customAuth("get repost");

    const userId = session.user?.id;

    const repost = await repostGet(repostId, userId);

    return { success: true, repost };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong while getting a repost");
  }
}

async function repostsGet(userId: string) {
  "use cache";
  cacheTag(`reposts-${userId}`);

  return await prisma.repost.findMany({
    orderBy: {
      createdAt: "asc"
    },
    where: {
      authorId: userId
    },
    include: {
      post: true
    }
  });
}

export async function getReposts(_prevState: null) {
  try {
    const session = await customAuth("get reposts");

    const userId = session.user?.id;

    const reposts = await repostsGet(userId);
    return { success: true, reposts };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong while getting reposts");
  }
}

async function repostUndo({
  postId,
  userId,
  profileId
}: {
  postId: string;
  userId: string;
  profileId: string;
}) {
  const where = {
    AND: [
      {
        postId,
        authorId: userId
      }
    ]
  };

  const isRepost = await prisma.repost.findMany({ where });

  if (isRepost.length === 0) return;

  const repost = await prisma.repost.deleteMany({ where });

  updateTag(`reposts-${userId}`);
  updateTag(`repost-${postId}`);
  updateTag(`posts-${userId}`);
  updateTag(`posts`);
  updateTag(`bookmarks-${userId}`);

  updateTag(`posts-liked-by-me-${profileId}`);
  updateTag(`posts-reposted-by-me-${profileId}`);
  updateTag(`posts-replied-by-me-${profileId}`);

  if (profileId === userId) return;

  updateTag(`posts-reposted-by-me-${userId}`);
}

export async function undoRepost(
  _prevState: null,
  { postId, profileId }: { postId: string; profileId: string }
) {
  try {
    const session = await customAuth("undo repost");

    const userId = session.user?.id;

    await repostUndo({ postId, userId, profileId });

    return { success: true };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong while deleting the repost");
  }
}
