"use client";

import * as Icon from "@/app/components/SvgIcon";
import { Button, Form, Input, Separator } from "./Ui";
import { useActionState, useState } from "react";
import { githubSignIn, googleSignIn } from "../lib/actions/auth/signup";
import { handleLogin } from "../lib/actions/auth/login";

const loginDataInit = {
  email: "",
  password: ""
};

export function AuthFormWrap() {
  const [loginData, setLoginData] = useState(loginDataInit);

  const [googleState, googleAction, googlePending] = useActionState(
    googleSignIn,
    null
  );
  const [githubState, githubAction, githubPending] = useActionState(
    githubSignIn,
    null
  );

  const [loginState, loginAction, loginPending] = useActionState(
    handleLogin,
    null
  );

  const [loginGuestState, loginGuestAction, loginGuestPending] = useActionState(
    handleLogin,
    null
  );

  function handleLoginInputChange() {
    setLoginData;
  }

  return (
    <div className="flex flex-col flex-1 gap-y-6">
      <Form action={googleAction}>
        <Button
          CustomIcon={Icon.Google}
          text="Continue with Google"
          pending={googlePending}
        />
      </Form>

      <Form action={githubAction}>
        <Button
          CustomIcon={Icon.Github}
          text="Continue with Github"
          pending={githubPending}
        />
      </Form>

      <form action={loginGuestAction} className="flex flex-col">
        {loginGuestState?.error && <p className="text-center">{loginGuestState.error}</p>}

        <Input
          placeholder="Email"
          name="email"
          type="email"
          readOnly={true}
          value="john@gmail.com"
          hidden={true}
        />
        <Input
          placeholder="Password"
          name="password"
          type="password"
          value="123456"
          readOnly={true}
          hidden={true}
        />

        <Button
          CustomIcon={Icon.Guest}
          text="Signup as guest (Readonly)"
          pending={loginGuestPending}
        />
      </form>

      <Separator text="or" />

      <form action={loginAction} className="flex flex-col gap-y-6">
        {/* Use a tooltip to show when the login is invalid */}
        {loginState?.error && <p>{loginState.error}</p>}

        <Input
          placeholder="Email"
          name="email"
          type="email"
          value={loginData.email}
          onChange={handleLoginInputChange}
        />
        <Input
          placeholder="Password"
          name="password"
          type="password"
          value={loginData.password}
          onChange={handleLoginInputChange}
        />
        <Button text="Continue to Login" pending={loginPending} />
      </form>

      <div className="text-gray-500 text-[11px] text-center">
        By continuing, you agree to our{" "}
        <div className="text-white font-bold">
          Terms of Service. Privacy Policy
        </div>{" "}
        and Cookie Use
      </div>
    </div>
  );
}
