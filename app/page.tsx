import * as Icon from "./components/SvgIcon";
import { Button, Input, Period, Separator } from "./components/Ui";
import XHero from "./components/XHero";

export default async function Home() {
  return (
    <>
      <main className="max-w-[1200px] m-auto px-4 py-10 min-h-dvh flex max-lg:w-fit">
        <div className="flex flex-col flex-1 gap-y-20 max-lg:items-center">
          <h1 className="text-wrap text-[clamp(2.5rem,8vw,5rem)] font-bold text-white lg:text-center">
            Happening now.
          </h1>

          <div className="flex flex-col gap-y-6 max-w-[400px]">
            <Button CustomIcon={Icon.Google} text="Continue with Google" />
            <Button CustomIcon={Icon.Github} text="Continue with Github" />
            <Button CustomIcon={Icon.Guest} text="Signup as guest (Readonly)" />
            <Separator text="or" />
            <form action="" className="flex flex-col gap-y-6">
              <Input placeholder="Email or Username" />
              <Input placeholder="Password" />
              <Button text="Continue" />
            </form>
            <div className="text-gray-500 text-[11px] text-center">
              By continuing, you agree to our{" "}
              <div className="text-white font-bold">
                Terms of Service. Privacy Policy
              </div>{" "}
              and Cookie Use
            </div>
          </div>
        </div>
        <div className="flex-[0.3] hidden lg:flex"></div>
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

//  continue from making the form responsive
