"use server";

import { customAuth } from "@/app/utils/helper-server";
import { Post } from "@/app/utils/type";
import { unstable_noStore, updateTag } from "next/cache";
import { uploadToCloudinary } from "../cloudinary";
import { AppError } from "../error";
import { prisma } from "../prisma";

export type PostState = {
  success: boolean;
  error?: AppError ;
  post?: Post;
};

interface CreatePostState {
  success: boolean;
  error?: AppError | string;
  post?: Post;
}

export async function createPost(
  _prevState: null | CreatePostState,
  formData: FormData
): Promise<CreatePostState> {
  try {
    const session = await customAuth("create post");

    const userId = session.user?.id;

    const post = await postCreation(formData, userId);

    return { success: true, post };
  } catch (error) {
    console.error("Create post failed", error);

    if (error instanceof AppError) {
      return { success: false, error };
    }

    return { success: false, error: "Something went wrong" };
  }
}

export async function getPost(
  _prevState: null,
  postId: string
): Promise<PostState> {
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

export async function getPosts(
  _prevState: null,
  { postCursor, profileId }: { postCursor: string; profileId: string }
) {
  try {
    const session = await customAuth("get my posts");

    const userId = session.user?.id;

    const postsObj = await myPosts({ userId: userId!, postCursor, profileId });

    return { success: true, postsObj };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong while getting posts");
  }
}

async function postLikedByMe({
  userId,
  postCursor,
  profileId
}: {
  userId: string;
  postCursor: string;
  profileId: string;
}) {
  unstable_noStore();

  const TAKE = 10;

  const posts = await prisma.post.findMany({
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
    take: TAKE + 1,
    ...(postCursor ? { cursor: { id: postCursor }, skip: 1 } : {}),
    include: getPostInclude({ userId })
  });

  const hasMore = posts.length > TAKE;
  const data = hasMore ? posts.slice(0, -1) : posts;

  return { posts: data, nextCursor: data[data.length - 1]?.id ?? null };
}

export async function getPostsLikedByMe(
  _prevState: null,
  { postCursor, profileId }: { postCursor: string; profileId: string }
) {
  try {
    const session = await customAuth("get posts liked me");

    const userId = session.user?.id;

    const postsObj = await postLikedByMe({
      userId: userId!,
      postCursor,
      profileId
    });

    return { success: true, postsObj };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong while getting posts");
  }
}

async function postRepostedByMe({
  userId,
  postCursor,
  profileId
}: {
  userId: string;
  postCursor: string;
  profileId: string;
}) {
  unstable_noStore();

  const TAKE = 10;

  const posts = await prisma.post.findMany({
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
    take: TAKE + 1,
    ...(postCursor ? { cursor: { id: postCursor }, skip: 1 } : {}),
    include: getPostInclude({ userId })
  });

  const hasMore = posts.length > TAKE;
  const data = hasMore ? posts.slice(0, -1) : posts;

  return { posts: data, nextCursor: data[data.length - 1]?.id ?? null };
}

export async function getPostsRepostedByMe(
  _prevState: null,
  { postCursor, profileId }: { postCursor: string; profileId: string }
) {
  try {
    const session = await customAuth("get posts reposted by me");

    const userId = session.user?.id;

    const postsObj = await postRepostedByMe({
      userId: userId!,
      postCursor,
      profileId
    });

    return { success: true, postsObj };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong while getting posts");
  }
}

async function postRepliedByMe({
  userId,
  postCursor,
  profileId
}: {
  userId: string;
  postCursor: string;
  profileId: string;
}) {
  unstable_noStore();

  const TAKE = 10;

  const posts = await prisma.post.findMany({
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
    take: TAKE + 1,
    ...(postCursor ? { cursor: { id: postCursor }, skip: 1 } : {}),
    include: getPostInclude({ userId })
  });

  const hasMore = posts.length > TAKE;
  const data = hasMore ? posts.slice(0, -1) : posts;

  return { posts: data, nextCursor: data[data.length - 1]?.id ?? null };
}

export async function getPostsRepliedByMe(
  _prevState: null,
  { postCursor, profileId }: { postCursor: string; profileId: string }
) {
  try {
    const session = await customAuth("get posts reposted by me");

    const userId = session.user?.id;

    const postsObj = await postRepliedByMe({
      userId: userId!,
      postCursor,
      profileId
    });

    return { success: true, postsObj };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong while getting posts");
  }
}

export async function getForYouPosts(
  _prevState: null,
  { postCursor }: { postCursor: string }
) {
  try {
    const session = await customAuth("get for you posts");

    const userId = session.user?.id;

    const postsObj = await forYouPosts({ userId: userId!, postCursor });

    return { success: true, postsObj };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error(
      `Something went wrong while getting for you posts ${error}`
    );
  }
}

export async function getFollowingPosts(
  _prevState: null,
  { postCursor }: { postCursor: string }
) {
  try {
    const session = await customAuth("get following posts");

    const userId = session.user?.id;

    const postsObj = await followingPosts({ userId: userId!, postCursor });

    return { success: true, postsObj };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error(
      `Something went wrong while getting following posts ${error}`
    );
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

    await postUpdate(formData, postId, userId);

    return { success: true };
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

async function forYouPosts({
  userId,
  postCursor
}: {
  userId: string;
  postCursor: string;
}) {
  unstable_noStore();

  const TAKE = 10;

  const posts = await prisma.post.findMany({
    orderBy: {
      createdAt: "desc"
    },
    take: TAKE + 1,
    ...(postCursor ? { cursor: { id: postCursor }, skip: 1 } : {}),
    include: getPostInclude({ userId })
  });

  const hasMore = posts.length > TAKE;
  const data = hasMore ? posts.slice(0, -1) : posts;

  return { posts: data, nextCursor: data[data.length - 1]?.id ?? null };
}

async function followingPosts({
  userId,
  postCursor
}: {
  userId: string;
  postCursor: string;
}) {
  unstable_noStore();

  const TAKE = 10;

  const posts = await prisma.post.findMany({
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
    take: TAKE + 1,
    ...(postCursor ? { cursor: { id: postCursor }, skip: 1 } : {}),
    include: getPostInclude({ userId })
  });

  const hasMore = posts.length > TAKE;
  const data = hasMore ? posts.slice(0, -1) : posts;

  return { posts: data, nextCursor: data[data.length - 1]?.id ?? null };
}

async function myPosts({
  userId,
  postCursor,
  profileId
}: {
  userId: string;
  postCursor: string;
  profileId: string;
}) {
  unstable_noStore();

  const TAKE = 10;

  const posts = await prisma.post.findMany({
    orderBy: {
      createdAt: "desc"
    },
    where: {
      authorId: profileId
    },
    take: TAKE + 1,
    ...(postCursor ? { cursor: { id: postCursor }, skip: 1 } : {}),
    include: getPostInclude({ userId })
  });

  const hasMore = posts.length > TAKE;
  const data = hasMore ? posts.slice(0, -1) : posts;

  return { posts: data, nextCursor: data[data.length - 1]?.id ?? null };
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

  return await prisma.post.create({
    data: {
      authorId: userId,
      caption: caption as string,
      mediaUrl,
      mediaType: (media as { type: string })?.type
    }
  });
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
        where: { authorId: userId }
      },
      reposts: {
        where: { authorId: userId }
      },
      bookmarks: {
        where: { authorId: userId }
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
          followings: {
            where: { followerId: userId },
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
      mediaType: (media as { type: string })?.type
    }
  });

  updateTag(`posts-${userId}`);
}

function getPostInclude({ userId }: { userId: string }) {
  return {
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
        id: true,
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
  };
}
