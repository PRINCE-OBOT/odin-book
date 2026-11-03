import { Suspense } from "react";
import { RootContent } from "../components/RootContent";
import { auth } from "@/auth";
import { Session } from "next-auth";
import QueryProvider from "../components/QueryProvider";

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
      <QueryProvider>
        <RootContentWrap>
          {children}
          {editProfile}
          {comingSoon}
        </RootContentWrap>
      </QueryProvider>
    </Suspense>
  );
}
