"use server";

import { auth } from "@/auth";
import { prisma } from "../prisma";
import { uploadToCloudinary } from "../cloudinary";
import { cacheTag, updateTag } from "next/cache";

export type PostState = {} | null;

export const getPostFromDB = async (postId: string) => {
  return await prisma.post.findUnique({
    where: {
      id: postId
    }
  });
};

export async function getPost(_prevState: PostState, postId: string) {
  ("use cache");
  cacheTag(`post-${postId}`);

  const session = await auth();
  if (!session?.user) {
    return {
      success: false,
      error: "You must be logged in to get a post."
    };
  }

  try {
    const post = await getPostFromDB(postId);

    return { success: true, post };
  } catch (error) {
    console.error("Failed getting post", error);
    return {
      success: false,
      error: "Failed to get post."
    };
  }
}

export async function getPosts(_prevState: PostState) {
  ("use cache");
  cacheTag("posts");

  const session = await auth();
  if (!session?.user) {
    return {
      success: false,
      error: "You must be logged in to get a posts."
    };
  }

  try {
    const posts = await prisma.post.findMany();

    return { success: true, posts };
  } catch (error) {
    console.error("Failed getting posts", error);
    return {
      success: false,
      error: "Failed to get posts."
    };
  }
}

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

        updateTag("posts");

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

        // render fresh posts from `getPosts`
        updateTag("posts");

        // render fresh post from `getPost`
        updateTag(`post-${postId}`);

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

    updateTag("posts");

    return { success: true, post };
  } catch (error) {
    console.error("Failed deleting post", error);
    return {
      success: false,
      error: "Failed to deleting post."
    };
  }
}
