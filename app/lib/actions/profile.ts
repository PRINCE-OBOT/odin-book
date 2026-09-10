"use cache";

import { LOGGED_IN_MSG } from "@/app/utils/helper";
import { auth } from "@/auth";
import { cacheTag, updateTag } from "next/cache";
import { uploadToCloudinary } from "../cloudinary";
import { prisma } from "../prisma";

export type EditProfileState = {} | null;

export async function getProfile(_prevState: null) {
  const session = await auth();
  if (!session?.user) {
    return {
      success: false,
      error: `${LOGGED_IN_MSG} to get profile`
    };
  }
  const userId = session.user.id as string;

  cacheTag(`profile-${userId}`);

  try {
    const user = await prisma.user.findUnique({
      where: {
        id: userId
      }
    });

    return { success: true, user };
  } catch (error) {
    console.error("Failed getting user", error);
    return {
      success: false,
      error: "Failed to get user."
    };
  }
}

export async function editProfile(
  _prevState: EditProfileState,
  formData: FormData
): Promise<EditProfileState> {
  const session = await auth();
  if (!session?.user) {
    throw new Error(`${LOGGED_IN_MSG} to edit profile`);
  }

  const userId = session.user.id as string;

  const name = formData.get("name") as string;
  const bio = formData.get("bio") as string;
  const profileImg = formData.get("profileImg");
  const coverImg = formData.get("coverImg");

  try {
    const profileImgUrl =
      profileImg instanceof File && profileImg.size > 0
        ? ((await uploadToCloudinary(profileImg)) as { secure_url: string })
            .secure_url
        : null;

    const coverImgUrl =
      coverImg instanceof File && coverImg.size > 0
        ? ((await uploadToCloudinary(coverImg)) as { secure_url: string })
            .secure_url
        : null;

    try {
      const user = await prisma.user.update({
        where: { id: userId },
        data: {
          name,
          bio,
          ...(coverImgUrl && { coverImgUrl }),
          ...(profileImgUrl && { profileImgUrl })
        }
      });

      updateTag(`profile-${userId}`);

      return { success: true, user };
    } catch (error) {
      console.error("Error editing profile", error);
      return { success: false, error: "Failed to edit profile." };
    }
  } catch (error) {
    console.error("Error loading profile img or cover img", error);
    return { success: false, error: "Failed to create post." };
  }
}
