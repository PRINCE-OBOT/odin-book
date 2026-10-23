import { EditProfileContent } from "@/app/components/EditProfileContent";
import { Suspense } from "react";

async function EditProfileWrap() {
  //const username = (await auth()).sessoin.username;

  return <EditProfileContent username={"john123"} />;
}

export default function Setting() {
  return (
    <Suspense>
      <EditProfileWrap />
    </Suspense>
  );
}
