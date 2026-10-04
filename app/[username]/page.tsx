import { Suspense } from "react";
import { ProfilePageContent } from "../components/ProfilePageContent";
import { auth } from "@/auth";

async function ProfilePageWrap({ params }: { params: { username: string } }) {
  const { username } = await params;
  //  (await auth()).sessoin;
  const user = { username: "john123" }

  return <ProfilePageContent username={username} user={user} />;
}

export default function ProfilePage({
  params
}: {
  params: { username: string };
}) {
  return (
    <Suspense>
      <ProfilePageWrap params={params} />
    </Suspense>
  );
}
