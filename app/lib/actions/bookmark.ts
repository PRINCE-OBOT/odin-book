"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";

export type RepostState = {};

export async function createBookmark(
  _prevState: null,
  postId: string
): Promise<RepostState> {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: `${LOGGED_IN_MSG} to create a bookmark.` };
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

    return { success: true, bookmark };
  } catch (error) {
    console.error("Error creating bookmark:", error);
    return { success: false, error: "Failed to create bookmark." };
  }
}

export async function getBookmark(_prevState: null, bookmarkId: string) {
  "use cache";
  cacheTag(`bookmark-${bookmarkId}`);

  const session = await auth();
  if (!session?.user) {
    return {
      success: false,
      error: `${LOGGED_IN_MSG} to get a bookmark.`
    };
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

    return { success: true, bookmark };
  } catch (error) {
    console.error("Failed getting bookmark", error);
    return {
      success: false,
      error: "Failed to get bookmark."
    };
  }
}

export async function getBookmarks(_prevState: null) {
  "use cache";

  const session = await auth();
  if (!session?.user) {
    return {
      success: false,
      error: `${LOGGED_IN_MSG} to get bookmarks.`
    };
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
    console.error("Failed getting bookmarks", error);
    return {
      success: false,
      error: "Failed to get bookmarks."
    };
  }
}

export async function undoBookmark(_prevState: null, postId: string) {
  const session = await auth();
  if (!session?.user) {
    return {
      success: false,
      error: `${LOGGED_IN_MSG} to delete a bookmark.`
    };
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

    if (isRepost.length > 0) {
      await prisma.bookmark.deleteMany({ where });
    }

    updateTag(`bookmarks-${session.user.id}`);

    return { success: true };
  } catch (error) {
    console.error("Failed deleting bookmark", error);
    return {
      success: false,
      error: "Failed to deleting bookmark."
    };
  }
}
