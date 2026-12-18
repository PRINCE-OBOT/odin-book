"use client";

import * as Icon from "@/app/components/SvgIcon";
import React, { useActionState, useEffect, useState } from "react";
import { Button, Form, Input, Separator, Toast } from "@/app/components/Ui";
import { githubSignIn, googleSignIn } from "@/app/lib/actions/auth/signup";
import { handleLogin } from "@/app/lib/actions/auth/login";

import Link from "next/link";
import { AnimatePresence } from "motion/react";

export const TOAST_TIMEOUT = 3000;

const loginDataInit = {
  email: "",
  password: ""
};

export default function LoginView() {
  const [loginData, setLoginData] = useState(loginDataInit);
  const [authUse, setAuthUse] = useState("");

  const [_googleState, googleAction, googlePending] = useActionState(
    googleSignIn,
    null
  );
  const [_githubState, githubAction, githubPending] = useActionState(
    githubSignIn,
    null
  );

  const [loginState, loginAction, loginPending] = useActionState(
    handleLogin,
    null
  );

  const [_loginGuestState, loginGuestAction, loginGuestPending] =
    useActionState(handleLogin, null);

  function handleLoginInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    setLoginData((data) => ({ ...data, [e.target.name]: e.target.value }));
  }

  useEffect(() => {
    const timeout = setTimeout(() => {
      setAuthUse("");
    }, TOAST_TIMEOUT);

    return () => {
      clearTimeout(timeout);
    };
  }, [authUse]);

  const showLoginToast =
    authUse === "login" && !loginPending && loginState?.error;

  const showLoginGuestToast =
    !loginGuestPending && authUse === "guestLogin" && loginState?.error;

  return (
    <>
      <h1 className="text-wrap text-[clamp(2.5rem,8vw,4rem)] font-bold text-black">
        Happening now.
      </h1>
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

        <form
          onSubmit={() => setAuthUse("guestLogin")}
          action={loginGuestAction}
          className="flex flex-col"
        >
          <AnimatePresence initial={false}>
            {showLoginGuestToast && (
              <Toast
                id="login-guest"
                message={loginState?.error}
                color="error"
              />
            )}
          </AnimatePresence>

          <Input
            placeholder="Email"
            name="email"
            type="email"
            readOnly={true}
            value="guest123@gmail.com"
            hidden={true}
          />
          <Input
            placeholder="Password"
            name="password"
            type="password"
            value="password123"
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

        <form
          onSubmit={() => setAuthUse("login")}
          action={loginAction}
          className="flex flex-col gap-y-6"
        >
          <AnimatePresence initial={false}>
            {showLoginToast && (
              <Toast
                id="login-toast"
                message={loginState?.error}
                color="error"
              />
            )}
          </AnimatePresence>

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

        <Link
          className="decoration-white border-b-2 w-fit mx-auto"
          href="/auth/signup"
        >
          Signup
        </Link>

        <div className="text-gray-500 text-[11px] text-center">
          By continuing, you agree to our{" "}
          <div className="text-white font-bold">
            Terms of Service. Privacy Policy
          </div>{" "}
          and Cookie Use
        </div>
      </div>
    </>
  );
}
