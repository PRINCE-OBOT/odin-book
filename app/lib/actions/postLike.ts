"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, revalidateTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";
import { createNotification } from "./notification";
import { AppError } from "../error";
import { customAuth } from "@/app/utils/helper-server";
import { Post } from "@/app/utils/type";

export type PostLikeState = { success: boolean; error?: AppError };

interface Data {
  postId: string;
  to_id: string;
}

async function postLikeCreation({
  postId,
  userId,
  profileId
}: {
  postId: string;
  userId: string;
  profileId: string;
}) {
  const isPostLike = await prisma.postLike.findMany({
    where: {
      AND: [
        {
          authorId: userId,
          postId
        }
      ]
    }
  });

  if (isPostLike.length !== 0) return;

  await prisma.postLike.create({
    data: {
      authorId: userId,
      postId
    }
  });

  const post = (await prisma.post.findUnique({
    where: { id: postId }
  })) as Post;

  if (post.authorId !== userId) {
    await createNotification({
      type: "POST_LIKE",
      from_id: userId,
      to_id: post.authorId,
      postId: postId
    });
  }

  updateTag(`posts-${userId}`);
  updateTag(`posts`);
  updateTag(`post-${postId}`);
  updateTag(`bookmarks-${userId}`);
  updateTag(`notifications-${post.authorId}`);

  updateTag(`posts-liked-by-me-${profileId}`);
  updateTag(`posts-reposted-by-me-${profileId}`);
  updateTag(`posts-replied-by-me-${profileId}`);

  if (profileId === userId) return;

  revalidateTag(`posts-liked-by-me-${userId}`, "max");
  revalidateTag(`posts-reposted-by-me-${userId}`, "max");
  revalidateTag(`posts-replied-by-me-${userId}`, "max");
}

export async function createPostLike(
  _prevState: null,
  { postId, profileId }: { postId: string; profileId: string }
): Promise<PostLikeState> {
  try {
    const session = await customAuth("create post like");

    const userId = session.user?.id;

    await postLikeCreation({ postId, userId, profileId });

    return { success: true };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error(`Something went wrong while creating a post like ${error}`);
  }
}

export async function getPostLikes(_prevState: null) {
  "use cache";

  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to get post likes.`);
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
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong while getting bookmark");
  }
}

async function postLikeUndo({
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

  const postLikes = await prisma.postLike.findMany({
    where
  });

  if (postLikes.length === 0) return;

  await prisma.postLike.deleteMany({ where });

  updateTag(`posts-${userId}`);
  updateTag(`posts`);
  updateTag(`bookmarks-${userId}`);

  updateTag(`posts-liked-by-me-${profileId}`);
  updateTag(`posts-reposted-by-me-${profileId}`);
  updateTag(`posts-replied-by-me-${profileId}`);

  if (profileId === userId) return;

  revalidateTag(`posts-liked-by-me-${userId}`, "max");
  revalidateTag(`posts-reposted-by-me-${userId}`, "max");
  revalidateTag(`posts-replied-by-me-${userId}`, "max");
}

export async function undoPostLike(
  _prevState: null,
  { postId, profileId }: { postId: string; profileId: string }
) {
  try {
    const session = await customAuth("undo post like");

    const userId = session.user?.id;

    await postLikeUndo({ postId, userId, profileId });

    return { success: true };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong while undoing post like");
  }
}
