"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { uploadToCloudinary } from "../cloudinary";
import { cacheTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";
import { AppError } from "../error";

export type PostState = {};

export async function createPost(
  _prevState: null | PostState,
  formData: FormData
): Promise<PostState> {
  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to create a post.`);
  }

  const caption = formData.get("caption");
  const media = formData.get("media");

  if (!caption && !media) {
    throw new AppError("Caption or Media is required");
  }

  try {
    const mediaUrl =
      media instanceof File && media.size > 0
        ? ((await uploadToCloudinary(media)) as { secure_url: string })
            .secure_url
        : null;

    const post = await prisma.post.create({
      data: {
        authorId: session.user.id as string,
        caption: caption as string,
        mediaUrl,
        mediaType: (media as { type: string }).type
      }
    });

    if (!post) {
      throw new AppError("Failed to create post");
    }

    updateTag(`posts-${session.user.id}`);
    updateTag("for-you-post");

    return { success: true, post };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}

export async function getPost(_prevState: null, postId: string) {
  "use cache";
  cacheTag(`post-${postId}`);

  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to get a post.`);
  }

  const authorId = session?.user.id;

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
          select: {
            id: true,
            content: true,
            authorId: true,
            postId: true,
            createdAt: true,
            author: true
          }
        },
        likes: true,
        reposts: true,
        bookmarks: true,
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

    if (!post) {
      throw new AppError("Failed to get post");
    }

    return { success: true, post };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}

export async function getPosts(_prevState: null) {
  "use cache";

  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to get posts.`);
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
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong while getting posts");
  }
}

export async function getForYouPosts(_prevState: null) {
  "use cache";

  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to get for you posts.`);
  }

  cacheTag(`posts-${session.user.id}`);

  const authorId = session.user.id;

  try {
    const posts = await prisma.post.findMany({
      orderBy: {
        createdAt: "asc"
      },

      include: {
        caption: true,
        mediaType: true,
        mediaUrl: true,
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
            name: true,
            bio: true,
            username: true,
            coverImgUrl: true,
            createdAt: true,
            profileImgUrl: true,
            _count: {
              select: {
                followers: true,
                followings: true
              }
            },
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
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong while getting for you posts");
  }
}

export async function getFollowingPosts(_prevState: null) {
  "use cache";

  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to get following post.`);
  }

  // todo- invalidate the below tag when a post action is performed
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
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong while getting following posts");
  }
}

export async function updatePost(
  _prevState: null,
  postId: string,
  formData: FormData
): Promise<PostState> {
  const session = await auth();
  if (!session?.user) {
    throw new AppError("You must be logged in to update a post.");
  }

  const caption = formData.get("caption");
  const media = formData.get("media");

  if (!caption || !media) throw new AppError("Failed to delete bookmark");

  try {
    const mediaUrl =
      media instanceof File && media.size > 0
        ? ((await uploadToCloudinary(media)) as { secure_url: string })
            .secure_url
        : null;

    const post = await prisma.post.update({
      where: { id: postId },
      data: {
        authorId: session.user.id as string,
        caption: caption as string,
        mediaUrl,
        mediaType: (media as { type: string }).type
      }
    });

    if (!post) {
      throw new AppError("Failed to update the post");
    }

    // render fresh posts from `getPosts`
    updateTag(`posts-${session.user.id}`);

    // render fresh post from `getPost`
    updateTag(`post-${postId}`);
    updateTag("for-you-post");

    return { success: true, post };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong while updating post");
  }
}

export async function deletePost(_prevState: null, postId: string) {
  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to get a delete a post.`);
  }

  try {
    const post = await prisma.post.delete({
      where: {
        id: postId
      }
    });

    if (!post) {
      throw new AppError("Failed to delete post");
    }

    updateTag(`posts-${session.user.id}`);
    updateTag("for-you-post");

    return { success: true };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong while deleting post");
  }
}
