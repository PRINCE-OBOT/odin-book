"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, updateTag } from "next/cache";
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

export async function getBookmark(_prevState: null, bookmarkId: string) {
  "use cache";
  cacheTag(`bookmark-${bookmarkId}`);

  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to get a bookmark.`);
  }

  try {
    const bookmark = await prisma.bookmark.findUnique({
      where: {
        id: bookmarkId
      },
      include: {
        post: true
      }
    });

    if (!bookmark) {
      throw new AppError("Failed to get bookmark");
    }

    return { success: true, bookmark };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong while getting bookmark");
  }
}

export async function getBookmarks(_prevState: null) {
  "use cache";

  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to get a bookmarks.`);
  }

  const authorId = session.user.id;

  cacheTag(`bookmarks-${authorId}`);

  try {
    const bookmarks = await prisma.bookmark.findMany({
      orderBy: {
        createdAt: "asc"
      },
      where: {
        authorId
      },
      include: {
        post: true
      }
    });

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
