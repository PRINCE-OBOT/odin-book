"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, unstable_noStore, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";
import { AppError } from "../error";
import { customAuth } from "@/app/utils/helper-server";

export type BookmarkState = {
  success: boolean;
  error?: AppError;
  bookmark?: { id: string };
  bookmarks?: [{}];
};

async function bookmarkCreation(postId: string, userId: string) {
  const isBookmarked = await prisma.bookmark.findMany({
    where: {
      AND: [
        {
          authorId: userId,
          postId
        }
      ]
    }
  });

  if (isBookmarked.length !== 0) return;

  await prisma.bookmark.create({
    data: {
      authorId: userId,
      postId
    }
  });

  updateTag(`bookmarks-${userId}`);
  updateTag(`posts`);
  updateTag(`posts-${userId}`);
}

export async function createBookmark(
  _prevState: null,
  { postId }: { postId: string }
): Promise<BookmarkState> {
  try {
    const session = await customAuth("create bookmark");

    const userId = session.user?.id;

    await bookmarkCreation(postId, userId);

    return { success: true };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error(`Something went wrong when creating a bookmark ${error}`);
  }
}

async function bookmarkGet({
  bookmarkId,
  userId
}: {
  bookmarkId: string;
  userId: string;
}) {
  unstable_noStore();

  return await prisma.bookmark.findUnique({
    where: {
      id: bookmarkId
    },
    include: {
      post: {
        select: {
          id: true,
          caption: true,
          mediaUrl: true,
          authorId: true,
          createdAt: true,
          author: {
            select: {
              name: true,
              username: true,
              profileImgUrl: true,
              followers: {
                where: { followingId: userId },
                select: { id: true }
              }
            }
          },
          _count: {
            select: {
              comments: true,
              likes: true,
              reposts: true,
              bookmarks: true
            }
          },
          comments: {
            where: { authorId: userId },
            select: { id: true }
          },
          likes: {
            where: { authorId: userId },
            select: { id: true }
          },
          reposts: {
            where: { authorId: userId },
            select: { id: true }
          },
          bookmarks: {
            where: { authorId: userId },
            select: { id: true }
          }
        }
      }
    }
  });
}

export async function getBookmark(_prevState: null, bookmarkId: string) {
  try {
    const session = await customAuth("get notifications");

    const userId = session.user?.id;

    const bookmark = await bookmarkGet({ bookmarkId, userId });
    return { success: true, bookmark };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong while getting bookmark");
  }
}

async function bookmarkGets({ userId }: { userId: string }) {
  "use cache";
  cacheTag(`bookmarks-${userId}`);

  return prisma.bookmark.findMany({
    orderBy: {
      createdAt: "desc"
    },
    where: {
      authorId: userId
    },
    include: {
      post: {
        select: {
          id: true,
          caption: true,
          mediaUrl: true,
          authorId: true,
          createdAt: true,
          author: {
            select: {
              name: true,
              username: true,
              profileImgUrl: true,
              followers: {
                where: { followingId: userId },
                select: { id: true }
              }
            }
          },
          _count: {
            select: {
              comments: true,
              likes: true,
              reposts: true,
              bookmarks: true
            }
          },
          comments: {
            where: { authorId: userId },
            select: { id: true }
          },
          likes: {
            where: { authorId: userId },
            select: { id: true }
          },
          reposts: {
            where: { authorId: userId },
            select: { id: true }
          },
          bookmarks: {
            where: { authorId: userId },
            select: { id: true }
          }
        }
      }
    }
  });
}

export async function getBookmarks(_prevState: null) {
  try {
    const session = await customAuth("get my bookmarks");

    const userId = session.user?.id;

    const bookmarks = await bookmarkGets({ userId });

    return { success: true, bookmarks };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}

async function bookmarkUndo(postId: string, userId: string) {
  const where = {
    AND: [
      {
        postId,
        authorId: userId
      }
    ]
  };

  const bookmarks = await prisma.bookmark.findMany({ where });

  if (bookmarks.length === 0) return;

  await prisma.bookmark.deleteMany({ where });

  updateTag(`bookmarks-${userId}`);
  updateTag(`posts-${userId}`);
  updateTag(`posts`);
}

export async function undoBookmark(
  _prevState: null,
  { postId }: { postId: string }
) {
  try {
    const session = await customAuth("toggle repost");

    const userId = session.user?.id;

    await bookmarkUndo(postId, userId);

    return { success: true };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error(`Something went wrong {${error}`);
  }
}
