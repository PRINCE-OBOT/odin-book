"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { uploadToCloudinary } from "../cloudinary";
import { cacheTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";

export type PostState = {};

export async function createPost(
  _prevState: null | PostState,
  formData: FormData
): Promise<PostState> {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: "You must be logged in to create a post." };
  }

  const caption = formData.get("caption");
  const media = formData.get("media");

  if (caption || media) {
    try {
      const mediaUrl =
        media instanceof File && media.size > 0
          ? ((await uploadToCloudinary(media)) as { secure_url: string })
              .secure_url
          : null;

      try {
        const post = await prisma.post.create({
          data: {
            authorId: session.user.id as string,
            caption: caption as string,
            mediaUrl,
            mediaType: (media as { type: string }).type
          }
        });

        updateTag(`posts-${session.user.id}`);
        updateTag("for-you-post");

        return { success: true, post };
      } catch (error) {
        console.error("Error creating post:", error);
        return { success: false, error: "Failed to create post." };
      }
    } catch (error) {
      console.error("Error loading media:", error);
      return { success: false, error: "Failed to load media to cloudinary." };
    }
  } else {
    return { success: false, error: "Caption or media is required." };
  }
}

export async function getPost(_prevState: null, postId: string) {
  "use cache";
  cacheTag(`post-${postId}`);

  const session = await auth();
  if (!session?.user) {
    return {
      success: false,
      error: "You must be logged in to get a post."
    };
  }

  const authorId = session.user.id as string;

  try {
    const post = await prisma.post.findUnique({
      where: {
        id: postId
      },
      include: {
        _count: {
          select: {
            comments: true,
            likes: true,
            reposts: true,
            bookmarks: true
          }
        },
        // `Greater than 0` is equivalent to `current user already (commented | liked | reposted)`
        comments: {
          where: { authorId },
          select: { id: true }
        },
        likes: {
          where: { authorId },
          select: { id: true }
        },
        reposts: {
          where: { authorId },
          select: { id: true }
        },
        bookmarks: {
          where: { authorId },
          select: { id: true }
        },
        author: true
      }
    });

    return { success: true, post };
  } catch (error) {
    console.error("Failed getting post", error);
    return {
      success: false,
      error: "Failed to get post."
    };
  }
}

export async function getPosts(_prevState: null) {
  "use cache";

  const session = await auth();
  if (!session?.user) {
    return {
      success: false,
      error: "You must be logged in to get a posts."
    };
  }

  cacheTag(`posts-${session.user.id}`);

  const authorId = session.user.id;

  try {
    const posts = await prisma.post.findMany({
      orderBy: {
        createdAt: "asc"
      },
      where: {
        authorId
      },
      include: {
        _count: {
          select: {
            comments: true,
            likes: true,
            reposts: true,
            bookmarks: true
          }
        },
        // `Greater than 0` is equivalent to `current user already (commented | liked | reposted)`
        comments: {
          where: { authorId },
          select: { id: true }
        },
        likes: {
          where: { authorId },
          select: { id: true }
        },
        reposts: {
          where: { authorId },
          select: { id: true }
        },
        bookmarks: {
          where: { authorId },
          select: { id: true }
        },
        author: true
      }
    });

    return { success: true, posts };
  } catch (error) {
    console.error("Failed getting posts", error);
    return {
      success: false,
      error: "Failed to get posts."
    };
  }
}

export async function getForYouPosts(_prevState: null) {
  "use cache";

  const session = await auth();
  if (!session?.user) {
    return {
      success: false,
      error: "You must be logged in to get for you posts."
    };
  }

  cacheTag(`posts-${session.user.id}`);

  const authorId = session.user.id;

  try {
    const posts = await prisma.post.findMany({
      orderBy: {
        createdAt: "asc"
      },

      include: {
        _count: {
          select: {
            comments: true,
            likes: true,
            reposts: true,
            bookmarks: true
          }
        },
        // `Greater than 0` is equivalent to `current user already (commented | liked | reposted)`
        comments: {
          where: { authorId },
          select: { id: true }
        },
        likes: {
          where: { authorId },
          select: { id: true }
        },
        reposts: {
          where: { authorId },
          select: { id: true }
        },
        bookmarks: {
          where: { authorId },
          select: { id: true }
        },
        author: {
          select: {
            followers: {
              where: { followingId: authorId },
              select: { id: true }
            },
            profileImgUrl: true,
            name: true,
            email: true,
            username: true
          }
        }
      }
    });

    return { success: true, posts };
  } catch (error) {
    console.error("Failed getting posts", error);
    return {
      success: false,
      error: "Failed to get posts."
    };
  }
}

export async function getFollowingPosts(_prevState: null) {
  "use cache";

  const session = await auth();
  if (!session?.user) {
    return { success: false, error: `${LOGGED_IN_MSG} to get following post.` };
  }

  cacheTag("following-post");

  const authorId = session.user.id;

  try {
    const posts = await prisma.post.findMany({
      where: {
        author: {
          followers: {
            some: {
              followerId: authorId
            }
          }
        }
      },
      orderBy: {
        createdAt: "asc"
      },
      include: {
        _count: {
          select: {
            comments: true,
            likes: true,
            reposts: true,
            bookmarks: true
          }
        },
        // `Greater than 0` is equivalent to `current user already (commented | liked | reposted)`
        comments: {
          where: { authorId },
          select: { id: true }
        },
        likes: {
          where: { authorId },
          select: { id: true }
        },
        reposts: {
          where: { authorId },
          select: { id: true }
        },
        bookmarks: {
          where: { authorId },
          select: { id: true }
        },
        author: {
          select: {
            followers: {
              where: { followingId: authorId },
              select: { id: true }
            }
          }
        }
      }
    });

    return { success: true, posts };
  } catch (error) {
    console.error("Failed getting following posts", error);
    return {
      success: false,
      error: "Failed to get following posts."
    };
  }
}

export async function updatePost(
  _prevState: null,
  postId: string,
  formData: FormData
): Promise<PostState> {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: "You must be logged in to update a post." };
  }

  const caption = formData.get("caption");
  const media = formData.get("media");

  if (caption || media) {
    try {
      const mediaUrl =
        media instanceof File && media.size > 0
          ? ((await uploadToCloudinary(media)) as { secure_url: string })
              .secure_url
          : null;

      try {
        const post = await prisma.post.update({
          where: { id: postId },
          data: {
            authorId: session.user.id as string,
            caption: caption as string,
            mediaUrl,
            mediaType: (media as { type: string }).type
          }
        });

        // render fresh posts from `getPosts`
        updateTag(`posts-${session.user.id}`);

        // render fresh post from `getPost`
        updateTag(`post-${postId}`);
        updateTag("for-you-post");

        return { success: true, post };
      } catch (error) {
        console.error("Error updating post:", error);
        return { success: false, error: "Failed to update post." };
      }
    } catch (error) {
      console.error("Error loading media:", error);
      return { success: false, error: "Failed to load media to cloudinary." };
    }
  } else {
    return { success: false, error: "Caption or media is required." };
  }
}

export async function deletePost(_prevState: null, postId: string) {
  const session = await auth();
  if (!session?.user) {
    return {
      success: false,
      error: "You must be logged in to delete a post."
    };
  }

  try {
    await prisma.post.delete({
      where: {
        id: postId
      }
    });

    updateTag(`posts-${session.user.id}`);
    updateTag("for-you-post");

    return { success: true };
  } catch (error) {
    console.error("Failed deleting post", error);
    return {
      success: false,
      error: "Failed to deleting post."
    };
  }
}
