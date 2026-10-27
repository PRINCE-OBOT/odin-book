"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { cacheTag, updateTag } from "next/cache";
import { LOGGED_IN_MSG } from "@/app/utils/helper";
import { createNotification } from "./notification";
import { AppError } from "../error";
import { uploadToCloudinary } from "../cloudinary";

export type CommentState = {};

interface Data {
  postId: string;
  to_id: string;
}

export async function createComment(
  { postId, to_id }: Data,
  _prevState: CommentState | null,
  formData: FormData
): Promise<CommentState> {
  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to comment on post.`);
  }

  const content = formData.get("content");
  const commentMedia = formData.get("comment-media");
  const userId = session.user.id as string;

  try {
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

    if (!comment) {
      throw new AppError(`Could not create comment`);
    }

    const res = { success: true, comment, notification: {} };

    if (comment && to_id !== userId) {
      const notification = await createNotification({
        type: "COMMENT",
        from_id: userId,
        to_id,
        postId,
        commentId: comment.id
      });

      if (!notification) {
        throw new AppError(`Could not create notification`);
      }

      res.notification = notification;
    }

    // Update tag so on page reload the post get fresh comments from `getComments`
    updateTag(`comments-${postId}`);
    updateTag("for-you-post");

    return res;
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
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

export async function deleteComment(
  _prevState: null,
  commentId: string,
  postId: string
) {
  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to delete comment.`);
  }

  try {
    const comment = await prisma.comment.delete({
      where: {
        id: commentId
      }
    });

    if (!comment) {
      throw new AppError(`Failed to deleting comment.`);
    }

    // Why comments-`postId` as tag
    // Because, user click on post to get comments
    // So mutating a comment, should return fresh comments

    // e.g, By marking the `comments-post1` as stale
    // So when you click on that post, you get fresh comments belonging to that post
    updateTag(`comments-${postId}`);
    updateTag("for-you-post");

    return { success: true };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong");
  }
}
