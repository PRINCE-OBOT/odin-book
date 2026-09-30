import { Suspense } from "react";
import { ProfilePageContent } from "../components/ProfilePageContent";

async function ProfilePageWrap({ params }: { params: { username: string } }) {
  const { username } = await params;
  return <ProfilePageContent username={username} />;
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
