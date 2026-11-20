"use server";

import { LOGGED_IN_MSG } from "@/app/utils/helper";
import { auth } from "@/auth";
import { cacheTag, revalidateTag, updateTag } from "next/cache";
import { uploadToCloudinary } from "../cloudinary";
import { prisma } from "../prisma";
import { AppError } from "../error";
import { customAuth } from "@/app/utils/helper-server";

export type EditProfileState = {} | null;

async function myProfile({
  username,
  myUsername,
  userId
}: {
  username: string;
  myUsername: string;
  userId: string;
}) {
  "use cache";
  cacheTag(`profile-${userId}`);

  return await prisma.user.findUnique({
    where: { username },
    include: {
      _count: {
        select: {
          followings: true,
          followers: true,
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
      }
    }
  });
}

export async function getProfile(_prevState: null, username: string) {
  try {
    const session = await customAuth("get profile data");

    const user = session.user as { id: string; username: string };

    const userId = user.id;
    const myUsername = user.username;

    return {
      success: true,
      user: await myProfile({ username, myUsername, userId })
    };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error(`Something went wrong while getting user profile ${error}`);
  }
}

async function profileEdit(formData: FormData, userId: string) {
  const name = formData.get("name") as string;
  const bio = formData.get("bio") as string;
  const profileImg = formData.get("profileImgUrl");
  const coverImg = formData.get("coverImgUrl");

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

  await prisma.user.update({
    where: { id: userId },
    data: {
      name,
      bio,
      ...(coverImgUrl && { coverImgUrl }),
      ...(profileImgUrl && { profileImgUrl })
    }
  });

  updateTag(`profile-${userId}`);
  updateTag(`posts-${userId}`);
}

export async function editProfile(
  _prevState: EditProfileState,
  formData: FormData
): Promise<EditProfileState> {
  try {
    const session = await customAuth("get profile data");

    const user = session.user as { id: string; username: string };

    const userId = user.id;

    await profileEdit(formData, userId);

    return { success: true };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error };
    }

    throw new Error("Something went wrong while updating user profile");
  }
}
