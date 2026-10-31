import { Period } from "../components/Ui";
import XHero from "../components/XHero";

export default function AuthLayout({ children }: LayoutProps<"/auth">) {
  return (
    <>
      <main className="px-4 py-10 min-h-dvh mx-auto flex max-lg:max-w-fit">
        <div className="flex flex-col flex-1 gap-y-20 max-w-[500px]">
          {children}
        </div>
        <XHero />
      </main>

      <footer className="flex flex-wrap justify-center gap-x-2 p-2 text-sm text-gray-500">
        <div>About</div>
        <Period />
        <div>Get App</div>
        <Period />
        <div>Grok</div>
        <Period />
        <div>Help</div>
        <Period />
        <div>Terms</div>
        <Period />
        <div>Privacy</div>
        <Period />
        <div>Cookies</div>
        <Period />
        <div>Careers</div>
        <Period />
        <div>Ads & Business</div>
      </footer>
    </>
  );
}
