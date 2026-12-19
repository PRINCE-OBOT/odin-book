import { authorizeCredentials } from "@/app/lib/auth/login";
import { prisma } from "@/app/lib/prisma";
import { PrismaAdapter } from "@auth/prisma-adapter";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: "jwt"
  },
  pages: {
    signIn: "/auth/login"
  },
  providers: [
    Google({
      allowDangerousEmailAccountLinking: true,
      profile(profile) {
        return {
          id: profile.sub,
          name: profile.name ?? profile.email.split("@")[0],
          email: profile.email,
          image: profile.picture,
          profileImgUrl: "/profile_placeholder.svg",
          coverImgUrl: "/cover_photo_placeholder.svg",
          username: profile.email.split("@")[0]
        };
      }
    }),
    GitHub({
      allowDangerousEmailAccountLinking: true,
      profile(profile) {
        return {
          id: profile.id.toString(),
          name: profile.name ?? profile.login,
          email: profile.email ?? `${profile.login}@users.noreply.github.com`,
          image: profile.avatar_url,
          profileImgUrl: "/profile_placeholder.svg",
          coverImgUrl: "/cover_photo_placeholder.svg",
          username: profile.login
        };
      }
      // authorization: {
      //   params: { prompt: "consent" }
      // }
    }),
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        return authorizeCredentials(credentials?.email, credentials?.password);
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.username = (user as { username?: string }).username;
        token.name = `${user.name}`;
      }

      if (token.id && !token.username) {
        let dbUser = await prisma.user.findUnique({
          where: { id: token.id as string },
          select: { username: true, email: true }
        });

        if (dbUser && !dbUser.username) {
          const base = (dbUser.email?.split("@")[0] ?? "user").toLowerCase();
          const username = `${base}${Math.floor(1000 + Math.random() * 9000)}`;
          dbUser = await prisma.user.update({
            where: { id: token.id as string },
            data: { username },
            select: { username: true, email: true }
          });
        }
        token.username = dbUser?.username ?? undefined;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        (session.user as { username?: string }).username =
          token.username as string;
        (session.user as { name?: string }).name = token.name as string;
      }
      return session;
    }
  }
});
