"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { uploadToCloudinary } from "../cloudinary";
import {
  cacheLife,
  cacheTag,
  revalidateTag,
  unstable_noStore,
  updateTag
} from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";
import { AppError } from "../error";
import { Session } from "next-auth";
import { customAuth } from "@/app/utils/helper-server";
import { Post } from "@/app/utils/type";

export type PostState = { success: boolean; error?: AppError };

export async function createPost(
  _prevState: null | PostState,
  formData: FormData
): Promise<PostState> {
  try {
    const session = await customAuth("create post");

    const userId = session.user?.id;

    await postCreation(formData, userId);

    return { success: true };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error(`Something went wrong ${error}`);
  }
}

export async function getPost(
  _prevState: null,
  postId: string
): Promise<{ success: boolean; post?: Post }> {
  try {
    const session = await customAuth("get single post");

    const userId = session.user?.id;

    const post = await singlePost(postId, userId);

    if (!post) {
      return { success: false };
    }

    return { success: true, post };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false };
    }

    throw new Error(`Something went wrong ${error}`);
  }
}

export async function getPosts(_prevState: null) {
  try {
    const session = await customAuth("get my posts");

    const userId = session.user?.id;

    const posts = await myPosts(userId!);

    return { success: true, posts };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong while getting posts");
  }
}

async function postLikedByMe(userId: string, profileId: string) {
  "use cache";
  cacheTag(`posts-liked-by-me-${profileId}`);

  return await prisma.post.findMany({
    orderBy: {
      createdAt: "desc"
    },
    where: {
      likes: {
        some: {
          authorId: profileId
        }
      }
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
            where: { followingId: userId },
            select: { id: true }
          }
        }
      }
    }
  });
}

export async function getPostsLikedByMe(_prevState: null, profileId: string) {
  try {
    const session = await customAuth("get posts liked me");

    const userId = session.user?.id;

    const posts = await postLikedByMe(userId!, profileId);

    return { success: true, posts };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong while getting posts");
  }
}

async function postRepostedByMe(userId: string, profileId: string) {
  "use cache";
  cacheTag(`posts-reposted-by-me-${profileId}`);

  return await prisma.post.findMany({
    orderBy: {
      createdAt: "desc"
    },
    where: {
      reposts: {
        some: {
          authorId: profileId
        }
      }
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
            where: { followingId: userId },
            select: { id: true }
          }
        }
      }
    }
  });
}

export async function getPostsRepostedByMe(
  _prevState: null,
  profileId: string
) {
  try {
    const session = await customAuth("get posts reposted by me");

    const userId = session.user?.id;

    const posts = await postRepostedByMe(userId!, profileId);

    return { success: true, posts };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong while getting posts");
  }
}

async function postRepliedByMe(userId: string, profileId: string) {
  "use cache";
  cacheTag(`posts-replied-by-me-${profileId}`);

  return await prisma.post.findMany({
    orderBy: {
      createdAt: "desc"
    },
    where: {
      comments: {
        some: {
          authorId: profileId
        }
      }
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
            where: { followingId: userId },
            select: { id: true }
          }
        }
      }
    }
  });
}

export async function getPostsRepliedByMe(_prevState: null, profileId: string) {
  try {
    const session = await customAuth("get posts reposted by me");

    const userId = session.user?.id;

    const posts = await postRepliedByMe(userId!, profileId);

    return { success: true, posts };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong while getting posts");
  }
}

export async function getForYouPosts(_prevState: null) {
  try {
    const session = await customAuth("get for you posts");

    const userId = session.user?.id;

    const posts = await forYouPosts(userId!);

    return { success: true, posts };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error(
      `Something went wrong while getting for you posts ${error}`
    );
  }
}

export async function getFollowingPosts(_prevState: null) {
  try {
    const session = await customAuth("get following posts");

    const userId = session.user?.id;

    const posts = await followingPosts(userId!);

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
  try {
    const session = await customAuth("update post");

    const userId = session.user?.id;

    const post = await postUpdate(formData, postId, userId);

    return { success: true, post };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong while updating post");
  }
}

export async function deletePost(_prevState: null, postId: string) {
  try {
    const session = await customAuth("delete post");

    const userId = session.user?.id;

    await postDeletion(postId, userId);

    updateTag(`posts-${userId}`);

    return { success: true };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong while deleting post");
  }
}

async function forYouPosts(userId: string) {
  "use cache";
  cacheTag(`posts-${userId}`);

  return await prisma.post.findMany({
    orderBy: {
      createdAt: "desc"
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
            where: { followingId: userId },
            select: { id: true }
          }
        }
      }
    }
  });
}

async function followingPosts(userId: string) {
  "use cache";
  cacheTag(`posts-${userId}`);

  return await prisma.post.findMany({
    where: {
      author: {
        followers: {
          some: {
            followingId: userId
          }
        }
      }
    },
    orderBy: {
      createdAt: "desc"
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
            where: { followingId: userId },
            select: { id: true }
          }
        }
      }
    }
  });
}

async function myPosts(userId: string) {
  "use cache";
  cacheTag(`posts-${userId}`);

  return await prisma.post.findMany({
    orderBy: {
      createdAt: "desc"
    },
    where: {
      authorId: userId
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
            where: { followingId: userId },
            select: { id: true }
          }
        }
      }
    }
  });
}

async function postCreation(formData: FormData, userId: string) {
  const caption = formData.get("caption");
  const media = formData.get("media");

  if (!caption && !media) {
    throw new AppError("Caption or Media is required");
  }

  const mediaUrl =
    media instanceof File && media.size > 0
      ? ((await uploadToCloudinary(media)) as { secure_url: string }).secure_url
      : null;

  await prisma.post.create({
    data: {
      authorId: userId,
      caption: caption as string,
      mediaUrl,
      mediaType: (media as { type: string }).type
    }
  });

  updateTag(`posts-${userId}`);
}

async function singlePost(postId: string, userId: string) {
  unstable_noStore();

  return await prisma.post.findUnique({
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
      },
      author: {
        select: {
          id: true,
          email: true,
          image: true,
          name: true,
          bio: true,
          username: true,
          coverImgUrl: true,
          createdAt: true,
          profileImgUrl: true,
          passwordHash: true,
          emailVerified: true,
          _count: {
            select: {
              followers: true,
              followings: true,
              posts: true
            }
          },
          followers: {
            where: { followingId: userId },
            select: { id: true }
          },
          conversationParticipants: {
            select: { userId: true, conversationId: true }
          }
        }
      }
    }
  });
}

async function postDeletion(postId: string, userId: string) {
  updateTag(`posts-${userId}`);

  await prisma.post.delete({
    where: {
      id: postId
    }
  });
}

async function postUpdate(formData: FormData, postId: string, userId: string) {
  const caption = formData.get("caption");
  const media = formData.get("media");

  if (!caption || !media) throw new AppError("Failed to delete bookmark");

  const mediaUrl =
    media instanceof File && media.size > 0
      ? ((await uploadToCloudinary(media)) as { secure_url: string }).secure_url
      : null;

  await prisma.post.update({
    where: { id: postId },
    data: {
      authorId: userId as string,
      caption: caption as string,
      mediaUrl,
      mediaType: (media as { type: string }).type
    }
  });

  updateTag(`posts-${userId}`);
}
