"use client";

import { queryProfile } from "../hooks-server";
import { Follow, ProfileImg } from "./Ui";

function SidebarHeaderContent({ data }) {
  return (
    <div className="flex flex-col gap-y-4 pt-7 text-sm">
      <ProfileImg profileImgUrl={`${data.profileImgUrl}`} />

      <div className="flex flex-col">
        <h1 className="text-2xl">{data.name}</h1>
        <p className="text-faint">{data.username}</p>
        <div className="flex gap-x-3">
          <Follow count={data._count.followings} text="Following" />
          <Follow count={data._count.followers} text="Followers" />
        </div>
      </div>
    </div>
  );
}

export function HomeSidebarContent({ username }: { username: string }) {
  const { data } = queryProfile(username, { notificationId: "", postId: "" });

  if (!data) return <div>Loading profile skeleton</div>;

  return (
    <div className="flex flex-col pl-2">
      <SidebarHeaderContent data={data} />
    </div>
  );
}
