import { Suspense } from "react";
import { RootContent } from "../components/RootContent";
import { auth } from "@/auth";
import { Session } from "next-auth";
import QueryProvider from "../components/QueryProvider";
import { AuthorProps } from "../utils/type";

async function RootContentWrap({ children }: { children: React.ReactNode }) {
  const session = (await auth()) as Session;

  const user = session?.user as AuthorProps;

  return <RootContent user={user}>{children}</RootContent>;
}

export default function AppLayout({
  children,
  editProfile,
  comingSoon
}: {
  children: React.ReactNode;
  editProfile: React.ReactNode;
  comingSoon: React.ReactNode;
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
