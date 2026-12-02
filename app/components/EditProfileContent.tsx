"use client";

import {
  EditProfileField,
  EditProfileClose,
  Toast,
  InputUploader
} from "@/app/components/Ui";
import { Camera, LucideIcon, X } from "lucide-react";
import React, { useActionState, useContext, useEffect, useState } from "react";
import { editProfile } from "../lib/actions/profile";
import { useRouter } from "next/navigation";
import { AnimatePresence } from "motion/react";
import { queryProfile } from "../hooks-server";
import { AuthContext, queryKeys } from "../utils/helper";
import { useQueryClient } from "@tanstack/react-query";
import { ServerActionContext } from "./RootContent";
import Image from "next/image";

function EditIcon({ Icon }: { Icon: LucideIcon }) {
  return (
    <button className="flex items-center justify-center rounded-full">
      <Icon size={25} />
    </button>
  );
}

export function EditProfileContent() {
  const { user } = useContext(AuthContext);

  const username = user.username;

  const router = useRouter();

  const { editProfileActionState, setShowEditToast } =
    useContext(ServerActionContext);

  const [_, editProfileAction, __] = editProfileActionState;

  const { data } = queryProfile(username, { notificationId: "", postId: "" });

  const [initField, setInitField] = useState(data);
  const [field, setField] = useState(data);

  useEffect(() => {
    if (!data) return;

    setField({ ...data });
    setInitField({ ...data });
  }, [data]);

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;

    setField((prev) => (prev ? { ...prev, [name]: value } : prev));
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    const name = e.target.name;

    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    setField((prev) => (prev ? { ...prev, [name]: objectUrl } : prev));
  }

  if (!field) return;

  const isSaveBtnDisabled =
    JSON.stringify(initField) === JSON.stringify(field) || !field.name;

  function handleSubmit(e: React.SubmitEvent) {
    setShowEditToast("show-profile-edit-toast");

    router.back();
  }

  if (!data) return;

  return (
    <>
      <form
        onSubmit={handleSubmit}
        action={editProfileAction}
        className="rounded-md bg-white border border-white-trans py-4 px-2 max-w-tablet m-auto"
      >
        <div className="grid grid-cols-[auto_1fr_auto] items-center py-4">
          <EditProfileClose />

          <div className="font-bold">Edit Profile</div>
          <button
            disabled={isSaveBtnDisabled}
            className="text-sm px-3 py-1 rounded-3xl text-black font-bold disabled:bg-pri/50 bg-pri"
          >
            Save
          </button>
        </div>

        {/* Cover picture */}
        <div className="relative h-25 bg-pri ">
          <div className="absolute inset-0 bg-white/50 flex justify-center items-center gap-x-6">
            <EditIcon Icon={Camera} />
          </div>

          <Image
            src={field.coverImgUrl!}
            alt=""
            fill
            sizes="100vw"
            className="object-cover"
          />
          <InputUploader name="coverImgUrl" onChange={handleFileChange} />

          {/* Profile picture */}
          <div className="absolute bottom-0 translate-y-[50%] left-3 h-[90px] w-[90px] rounded-full bg-white">
            <div className="absolute inset-0 bg-white/50 flex justify-center items-center rounded-full">
              <EditIcon Icon={Camera} />
            </div>

            <Image
              src={field.profileImgUrl!}
              alt=""
              fill
              sizes="100vw"
              className="object-cover rounded-full"
            />
            <InputUploader name="profileImgUrl" onChange={handleFileChange} />
          </div>
        </div>

        <div className="pt-[75px] p-3 flex flex-col gap-y-3">
          <EditProfileField
            name="name"
            desc="Name"
            value={field.name}
            onChange={handleInputChange}
          />
          <EditProfileField
            name="bio"
            desc="Bio"
            value={field.bio}
            onChange={handleInputChange}
          />
        </div>
      </form>
    </>
  );
}

/* 
dislay editing profile 

profile checks
if edit successful 
close the modal 
and update it to profile updated successfuly

else if error, upadte to could not update profile successfuly

close modal after 30 second
 */
