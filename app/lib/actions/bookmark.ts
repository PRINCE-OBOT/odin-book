"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";
import { AppError } from "../error";

export type BookmarkState = {
  success: boolean;
  error?: AppError;
  bookmark?: { id: string };
  bookmarks?: [{}];
};

export async function createBookmark(
  _prevState: null,
  postId: string
): Promise<BookmarkState> {
  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to create a bookmark.`);
  }

  const authorId = session.user.id as string;

  try {
    const bookmark = await prisma.bookmark.create({
      data: {
        authorId,
        postId
      }
    });

    updateTag(`bookmarks-${authorId}`);

    if (!bookmark) {
      throw new AppError(`Failed to create bookmark.`);
    }

    return { success: true, bookmark };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong when creating a bookmark");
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

export async function undoBookmark(_prevState: null, postId: string) {
  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to undo bookmark.`);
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

    const isRepost = await prisma.bookmark.findMany({ where });

    if (isRepost.length === 0) {
      throw new AppError(`Could not find bookmark to undo.`);
    }

    await prisma.bookmark.deleteMany({ where });

    updateTag(`bookmarks-${session.user.id}`);

    return { success: true };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}
