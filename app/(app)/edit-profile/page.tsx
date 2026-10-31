import { EditProfileContent } from "@/app/components/EditProfileContent";
import { Suspense } from "react";

async function EditProfileWrap() {

  return <EditProfileContent />;
}

export default function Setting() {
  return (
    <Suspense>
      <EditProfileWrap />
    </Suspense>
  );
}
