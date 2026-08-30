import * as Icon from "./components/SvgIcon";
import { Button, Input, Separator } from "./components/Ui";

export default async function Home() {
  return (
    <main className="max-w-[1200px] m-auto px-4 py-10 h-dvh flex">
      <aside className="flex flex-col flex-1 gap-y-20">
        <h1 className="text-wrap text-5xl font-semibold text-white">
          Happening now.
        </h1>

        <div className="flex flex-col gap-y-6">
          <Button CustomIcon={Icon.Google} text="Continue with Google" />
          <Button CustomIcon={Icon.Github} text="Continue with Github" />
          <Button CustomIcon={Icon.Guest} text="Signup as guest (Readonly)" />
          <Separator text="or" />
          <form action="" className="flex flex-col gap-y-6">
            <Input placeholder="Email or Username" />
            <Input placeholder="Password" />
            <Button text="Continue" />
          </form>
          <div className="text-gray-500 text-[11px] text-center">By continuing, you agree to our <div className="text-white font-bold">Terms of Service. Privacy Policy</div> and Cookie Use</div>
        </div>
      </aside>
      <aside className="flex-[0.6]"></aside>
      <aside className="bg-amber-100 flex-1">X</aside>
    </main>
  );
}
 