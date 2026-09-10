"use client";

import { EditProfileField, EditProfileClose } from "@/app/components/Ui";
import { Camera, LucideIcon, X } from "lucide-react";
import React, { useState } from "react";

function EditIcon({ Icon }: { Icon: LucideIcon }) {
  return (
    <button className="w-6 h-6 flex items-center justify-center bg-black/50 rounded-full">
      <Icon size={15} />
    </button>
  );
}

const fieldInit = {
  name: "Prince",
  bio: "Full stack web"
};

export function EditProfileContent() {
  const [field, setField] = useState(fieldInit);

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;

    setField((prev) => ({ ...prev, [name]: value }));
  }

  return (
    <div className="mx-auto max-w-[450px] items-center rounded-md bg-black border border-white-trans py-4 px-2">
      <div className="grid grid-cols-[auto_1fr_auto] items-center py-4">
        <EditProfileClose />

        <div className="font-bold">Edit Profile</div>
        <button className="bg-white  px-3 py-1 rounded-3xl text-black font-bold">Save</button>
      </div>

      <div className="relative h-[140px] bg-pri">
        <div className="absolute inset-0 bg-black/30 flex justify-center items-center gap-x-6">
          <EditIcon Icon={Camera} />
          <EditIcon Icon={X} />
        </div>
        <img
          src="/hero_page_image.jpg"
          alt=""
          className="h-full w-full object-cover"
        />

        <div className="absolute bottom-0 translate-y-[50%] left-3 h-[90px] w-[90px] rounded-full bg-white">
          <div className="absolute inset-0 bg-black/10 flex justify-center items-center">
            <EditIcon Icon={Camera} />
          </div>

          <img
            src="/shoe_belt_trouser.jpg"
            alt=""
            className="h-full w-full object-cover rounded-full"
          />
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
    </div>
  );
}
