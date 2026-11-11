"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, revalidateTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";
import { createNotification } from "./notification";
import { AppError } from "../error";
import { uploadToCloudinary } from "../cloudinary";
import { customAuth } from "@/app/utils/helper-server";
import { Post } from "@/app/utils/type";

export type CommentState = { success: boolean, post?: Post };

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
      commentMediaType: (commentMedia as { type: string }).type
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

  revalidateTag(`posts-${userId}`, "max");
  revalidateTag(`post-${postId}`, "max");

  if (profileId !== userId) {
    revalidateTag(`posts-liked-by-me-${userId}`, "max");
    revalidateTag(`posts-reposted-by-me-${userId}`, "max");
    revalidateTag(`posts-replied-by-me-${userId}`, "max");
  }

  return { post };
}

export async function createComment(
  { postId, profileId }: Data,
  _prevState: CommentState | null,
  formData: FormData
): Promise<CommentState> {
  try {
    const session = await customAuth("create comment");

    const userId = session.user?.id;

    const { post } = await commentCreation({
      postId,
      userId,
      profileId,
      formData
    });

    return { success: true, post };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false };
    }

    throw new Error("Something went wrong");
  }
}

export async function getComment(_prevState: null, commentId: string) {
  "use cache";
  cacheTag(`comment-${commentId}`);

  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to get a comment.`);
  }

  const authorId = session.user.id as string;

  try {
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
        // `Greater than 0` is equivalent to `current user already (commented | liked | reposted)`
        likes: {
          where: { authorId },
          select: { id: true }
        },
        post: {
          select: {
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
        }
      }
    });

    if (!comment) {
      throw new AppError(`Failed to get comment.`);
    }

    return { success: true, comment };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}

export async function getComments(_prevState: null, postId: string) {
  "use cache";
  cacheTag(`comments-${postId}`);

  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to get comments.`);
  }

  try {
    const comments = await prisma.comment.findMany({
      orderBy: {
        createdAt: "asc"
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
            authorId: session.user.id as string
          },
          select: {
            id: true
          }
        }
      }
    });

    return { success: true, comments };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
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
