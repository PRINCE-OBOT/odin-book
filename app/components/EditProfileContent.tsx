"use client";

import {
  EditProfileField,
  EditProfileClose,
  Toast,
  InputUploader
} from "@/app/components/Ui";
import { Camera, LucideIcon, X } from "lucide-react";
import React, { useActionState, useState } from "react";
import { editProfile } from "../lib/actions/profile";
import { useRouter } from "next/navigation";
import { AnimatePresence } from "motion/react";

function EditIcon({ Icon }: { Icon: LucideIcon }) {
  return (
    <button className="flex items-center justify-center rounded-full">
      <Icon size={25} />
    </button>
  );
}

const fieldInit = {
  name: "",
  bio: ""
};

/*
display picture from db
click on save without updating anything - nothing happen
select an image good, display the object url of it
*/
const mediaPreviewInit = {
  profileImg: "/shoe_belt_trouser.jpg",
  coverImg: "/hero_page_image.jpg"
};

const initialData = {
  name: "",
  bio: ""
};

// got data from data
// store two object as previous state and new state
// page render and check if the previous state is equal to the current one, if so disable button, else do not disable

export function EditProfileContent() {
  const router = useRouter();

  const [field, setField] = useState(fieldInit);
  const [mediaPreview, setMediaPreview] = useState(mediaPreviewInit);
  const [dataFromDb, setDataFromDb ] = useState(initialData)

  const [editProfileState, editProfileAction, editProfilePending] =
    useActionState(editProfile, null);


  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;

    setField((prev) => ({ ...prev, [name]: value }));
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    const name = e.target.name;

    if (!file) return;
    console.log(name)
    const objectUrl = URL.createObjectURL(file);
    setMediaPreview((prev) => ({ ...prev, [name]: objectUrl }));
  }

  return (
    <>
      <form
        action={editProfileAction}
        className="mx-auto max-w-[450px] items-center rounded-md bg-black border border-white-trans py-4 px-2"
      >
        <div className="grid grid-cols-[auto_1fr_auto] items-center py-4">
          <EditProfileClose />

          <div className="font-bold">Edit Profile</div>
          <button
            onClick={() => router.back()}
            disabled={`${dataFromDb}` === `${field}`}
            className="bg-white text-sm px-3 py-1 rounded-3xl text-black font-bold disabled:bg-pri/50"
          >
            Save
          </button>
        </div>
        
        {/* Cover picture */}
        <div className="relative h-[100px] bg-pri">
          <div className="absolute inset-0 bg-black/50 flex justify-center items-center gap-x-6">
            <EditIcon Icon={Camera} />
          </div>

          <img
            src={mediaPreview.coverImg}
            alt=""
            className="h-full w-full object-cover"
          />
          <InputUploader name="coverImg" onChange={handleFileChange} />

          {/* Profile picture */}
          <div className="absolute bottom-0 translate-y-[50%] left-3 h-[90px] w-[90px] rounded-full bg-white">
            <div className="absolute inset-0 bg-black/50 flex justify-center items-center rounded-full">
              <EditIcon Icon={Camera} />
            </div>

            <img
              src={mediaPreview.profileImg}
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
