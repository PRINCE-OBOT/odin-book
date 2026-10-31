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

function EditIcon({ Icon }: { Icon: LucideIcon }) {
  return (
    <button className="flex items-center justify-center rounded-full">
      <Icon size={25} />
    </button>
  );
}

export function EditProfileContent() {
  const { user } = useContext(AuthContext);
  const queryClient = useQueryClient();

  const username = user.username;

  const router = useRouter();

  const [editProfileState, editProfileAction, editProfilePending] =
    useActionState(editProfile, null);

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
    if (isSaveBtnDisabled) e.preventDefault();
  }

  return (
    <>
      <form
        onSubmit={handleSubmit}
        action={editProfileAction}
        className="rounded-md bg-white border border-white-trans py-4 px-2"
      >
        <div className="grid grid-cols-[auto_1fr_auto] items-center py-4">
          <EditProfileClose />

          <div className="font-bold">Edit Profile</div>
          <button
            disabled={isSaveBtnDisabled}
            className="text-sm px-3 py-1 rounded-3xl text-black font-bold disabled:bg-pri/50 bg-pri"
            onClick={() => {
              queryClient.invalidateQueries({
                queryKey: queryKeys.profile(username)
              });
              router.back();
            }}
          >
            Save
          </button>
        </div>

        {/* Cover picture */}
        <div className="relative h-[100px] bg-pri">
          <div className="absolute inset-0 bg-white/50 flex justify-center items-center gap-x-6">
            <EditIcon Icon={Camera} />
          </div>

          <img
            src={field.coverImgUrl}
            alt=""
            className="h-full w-full object-cover"
          />
          <InputUploader name="coverImg" onChange={handleFileChange} />

          {/* Profile picture */}
          <div className="absolute bottom-0 translate-y-[50%] left-3 h-[90px] w-[90px] rounded-full bg-white">
            <div className="absolute inset-0 bg-white/50 flex justify-center items-center rounded-full">
              <EditIcon Icon={Camera} />
            </div>

            <img
              src={field.profileImgUrl}
              alt=""
              className="h-full w-full object-cover rounded-full"
            />
            <InputUploader name="profileImg" onChange={handleFileChange} />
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

      <AnimatePresence initial={false}>
        {(editProfileState as { success: boolean })?.success ? (
          <Toast message="Successfully edited profile" color="success" />
        ) : null}
      </AnimatePresence>
    </>
  );
}
