"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { uploadToCloudinary } from "../cloudinary";

export type PostState = {} | null;

export async function createPost(
  _prevState: PostState,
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

export async function updatePost(
  postId: string,
  _prevState: PostState,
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

export async function deletePost(_prevState: PostState, postId: string) {
  const session = await auth();
  if (!session?.user) {
    return {
      success: false,
      error: "You must be logged in to delete a post."
    };
  }

  try {
    const post = await prisma.post.delete({
      where: {
        id: postId
      }
    });

    return { success: true, post };
  } catch (error) {
    console.error("Failed deleting post", error);
    return {
      success: false,
      error: "Failed to deleting post."
    };
  }
}
