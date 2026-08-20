"use server";

import { AuthError } from "next-auth";
import { auth, signIn } from "@/auth";
import { loginSchema } from "@/app/lib/validation/auth";
import { prisma } from "../../prisma";
import { uploadToCloudinary } from "../../cloudinary";

export type PostState = {} | null;

export async function createPost(
  _prevState: PostState,
  formData: FormData
): Promise<PostState> {
  const session = await auth();
  if (!session || !session.user) {
    return { success: false, error: "You must be logged in to create a post." };
  }

  const caption = formData.get("caption");
  const media = formData.get("media");
  console.log("caption", caption);

  try {
    const mediaUrl =
      media instanceof File && media.size > 0
        ? ((await uploadToCloudinary(media)) as { secure_url: string })
            .secure_url
        : null;
    console.log(mediaUrl);

    try {
      const post = await prisma.post.create({
        data: {
          authorId: session.user.id as string,
          caption: caption as string,
          mediaUrl,
          mediaType: (media as { type: string }).type
        }
      });

      console.log("post", post);
      return { success: true, post };
    } catch (error) {
      console.error("Error creating post:", error);
      return { success: false, error: "Failed to create post." };
    }
  } catch (error) {
    console.error("Error loading media:", error);
    return { success: false, error: "Failed to load media to cloudinary." };
  }
}
