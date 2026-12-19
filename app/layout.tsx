import type { Metadata } from "next";
// import { Geist_Mono } from "next/font/google";
import "./globals.css";

// const geistMono = Geist_Mono({
//   variable: "--font-geist-mono",
//   subsets: ["latin"]
// });

export const metadata: Metadata = {
  title: "Odin Book",
  description:
    "Odin Book is an X-inspired social media platform where users can share posts, connect with others, and interact in real time. Built as the final project of The Odin Project."
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // className={`${geistMono.className} antialiased flex h-dvh justify-center`}
      className={`antialiased flex h-dvh justify-center`}
    >
      <body className="flex-1 max-w-desktop relative px-2">{children}</body>
    </html>
  );
}
