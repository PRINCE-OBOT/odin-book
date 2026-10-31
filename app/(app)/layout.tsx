import { Suspense } from "react";
import { RootContent } from "../components/RootContent";
import { auth } from "@/auth";
import { Session } from "next-auth";

async function RootContentWrap({ children }: { children: React.ReactNode }) {
  const session = (await auth()) as Session;

  const user = session?.user as { username: string };

  return <RootContent user={user}>{children}</RootContent>;
}

export default function AppLayout({
  children,
  editProfile,
  comingSoon
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense>
      <RootContentWrap>
        {children}
        {editProfile}
        {comingSoon}
      </RootContentWrap>
    </Suspense>
  );
}
