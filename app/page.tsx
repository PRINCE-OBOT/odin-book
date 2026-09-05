import { PostsCarousel } from "./components/PostsCarousel";
import { XLogo } from "./components/SvgIcon";

export default async function Home() {
  return (
    <div className="flex flex-col h-dvh dark:bg-black">
      <header className="flex flex-col p-2 gap-y-6">
        <div className="flex justify-between">
          <div className="border-amber-600 border-2 min-w-ssm min-h-ssm rounded-full"></div>
          <XLogo dim="max-w-ssm" />
          <div className="min-w-ssm min-h-ssm rounded-full"></div>
        </div>

        <PostsCarousel />
      </header>

      {/* <main className="flex-1 bg-red-300">ko</main> */}

      <footer className="bg-pink-500">oa</footer>
    </div>
  );
}
