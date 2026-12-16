"use server";

import { customAuth } from "@/app/utils/helper-server";
import { Post } from "@/app/utils/type";
import {
  cacheTag,
  revalidateTag,
  unstable_noStore,
  updateTag
} from "next/cache";
import { uploadToCloudinary } from "../cloudinary";
import { AppError } from "../error";
import { prisma } from "../prisma";
import { createNotification } from "./notification";

export type CommentState = {
  success: boolean;
  error?: AppError | string;
  post?: Post;
  comment?: {
    id: string;
    createdAt: Date;
    postId: string;
    authorId: string;
    content: string;
    commentMediaUrl: string | null;
    commentMediaType: string | null;
  };
};

interface Data {
  postId: string;
  profileId: string;
}

async function commentCreation({
  postId,
  userId,
  profileId,
  formData
}: {
  postId: string;
  userId: string;
  profileId: string;
  formData: FormData;
}) {
  const content = formData.get("content");
  const commentMedia = formData.get("comment-media");

  if (!content && !commentMedia)
    throw new AppError(`Comment content is required`);

  const commentMediaUrl =
    commentMedia instanceof File && commentMedia.size > 0
      ? ((await uploadToCloudinary(commentMedia)) as { secure_url: string })
          .secure_url
      : null;

  const comment = await prisma.comment.create({
    data: {
      authorId: userId,
      postId,
      content: content as string,
      commentMediaUrl,
      commentMediaType: (commentMedia as { type: string })?.type
    }
  });

  const post = (await prisma.post.findUnique({
    where: { id: postId }
  })) as Post;

  if (post.authorId !== userId) {
    await createNotification({
      type: "COMMENT",
      from_id: userId,
      to_id: post.authorId,
      postId,
      commentId: comment.id
    });
  }

  updateTag(`posts-liked-by-me-${profileId}`);
  updateTag(`posts-reposted-by-me-${profileId}`);
  updateTag(`posts-replied-by-me-${profileId}`);
  updateTag(`comments-${postId}`);
  updateTag(`posts`);
  updateTag(`notifications-${post.authorId}`);
  revalidateTag(`posts-${userId}`, "max");

  if (profileId !== userId) {
    revalidateTag(`posts-liked-by-me-${userId}`, "max");
    revalidateTag(`posts-reposted-by-me-${userId}`, "max");
    revalidateTag(`posts-replied-by-me-${userId}`, "max");
  }

  return { post, comment };
}

export async function createComment(
  { postId, profileId }: Data,
  _prevState: CommentState | null,
  formData: FormData
): Promise<CommentState> {
  try {
    const session = await customAuth("create comment");

    const userId = session.user?.id;

    const { post, comment } = await commentCreation({
      postId,
      userId,
      profileId,
      formData
    });

    return { success: true, post, comment };
  } catch (error) {
    console.error("Create comment failed", error);

    if (error instanceof AppError) {
      return { success: false, error };
    }
    return { success: false, error: "Something went wrong" };
  }
}

async function singleComment(commentId: string, userId: string) {
  unstable_noStore();

  const comment = await prisma.comment.findUnique({
    where: {
      id: commentId
    },
    include: {
      _count: {
        select: {
          likes: true
        }
      },
      author: true,
      // `Greater than 0` is equivalent to `current user already (commented | liked | reposted)`
      likes: {
        where: { authorId: userId },
        select: { id: true }
      }
    }
  });

  return comment;
}

export async function getComment(_prevState: null, commentId: string) {
  try {
    const session = await customAuth("get single comment");

    const userId = session.user?.id;

    const comment = await singleComment(commentId, userId);

    return { success: true, comment };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}

async function commentGets(postId: string, userId: string) {
  "use cache";
  cacheTag(`comments-${postId}`);

  return await prisma.comment.findMany({
    orderBy: {
      createdAt: "desc"
    },
    where: {
      postId
    },
    include: {
      _count: {
        select: {
          likes: true
        }
      },
      likes: {
        where: {
          authorId: userId
        },
        select: {
          id: true
        }
      },
      author: {
        select: {
          id: true,
          email: true,
          passwordHash: true,
          emailVerified: true,
          image: true,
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
          }
        }
      }
    }
  });
}

export async function getComments(_prevState: null, postId: string) {
  try {
    const session = await customAuth("get comments");

    const userId = session.user?.id;

    const comments = await commentGets(postId, userId);

    return { success: true, comments };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error(`Something went wrong ${error}`);
  }
}

async function commentDeletion({
  commentId,
  postId,
  profileId,
  userId
}: {
  commentId: string;
  postId: string;
  profileId: string;
  userId: string;
}) {
  await prisma.comment.delete({
    where: {
      id: commentId
    }
  });

  updateTag(`posts-${userId}`);
  updateTag(`comments-${postId}`);

  updateTag(`posts-liked-by-me-${profileId}`);
  updateTag(`posts-reposted-by-me-${profileId}`);
  updateTag(`posts-replied-by-me-${profileId}`);

  if (profileId === userId) return;

  revalidateTag(`posts-liked-by-me-${userId}`, "max");
  revalidateTag(`posts-reposted-by-me-${userId}`, "max");
  revalidateTag(`posts-replied-by-me-${userId}`, "max");
}

export async function deleteComment(
  _prevState: null,
  {
    commentId,
    postId,
    profileId
  }: { commentId: string; postId: string; profileId: string }
) {
  try {
    const session = await customAuth("delete comment");

    const userId = session.user?.id;

    await commentDeletion({ commentId, postId, profileId, userId });

    return { success: true };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}
