import { Suspense } from "react";
import { ProfilePageContent } from "../../components/ProfilePageContent";

async function ProfilePageWrap({ params }: { params: { username: string } }) {

  const { username } = await params;



  return <ProfilePageContent username={username.replaceAll("%40", "@")} />;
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
