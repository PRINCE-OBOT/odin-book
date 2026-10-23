"use cache";

import { LOGGED_IN_MSG } from "@/app/utils/helper";
import { auth } from "@/auth";
import { cacheTag, updateTag } from "next/cache";
import { uploadToCloudinary } from "../cloudinary";
import { prisma } from "../prisma";
import { AppError } from "../error";

export type EditProfileState = {} | null;

export async function getProfile(_prevState: null, username: string) {
  const session = await auth();
  if (!session?.user) {
    throw new AppError(`${LOGGED_IN_MSG} to get profile data.`);
  }

  const user = session.user as { id: string; username: string };

  const userId = user.id;
  const myUsername = user.username;

  cacheTag(`profile-${userId}`);

  try {
    const user = await prisma.user.findUnique({
      where: { username },
      include: {
        _count: {
          select: {
            followings: true,
            followers: true
          }
        },
        followers: {
          where: { followingId: userId },
          select: { id: true }
        },

        conversationParticipants: {
          where: {
            conversation: {
              participants: {
                some: {
                  user: {
                    username: myUsername
                  }
                }
              }
            }
          }
        },
        posts: true
      }
    });

    if (!user) {
      throw new AppError("Failed to get profile data");
    }

    return { success: true, user };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error(`Something went wrong while getting user profile ${error}`);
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

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        name,
        bio,
        ...(coverImgUrl && { coverImgUrl }),
        ...(profileImgUrl && { profileImgUrl })
      }
    });

    if (!user) {
      throw new AppError("Failed to update user profile");
    }

    updateTag(`profile-${userId}`);

    return { success: true, user };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong while updating user profile");
  }
}
