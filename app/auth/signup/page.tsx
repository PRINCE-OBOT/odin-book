"use client";

import { LogIn } from "lucide-react";
import { useActionState, useState } from "react";

import { handleSignup } from "@/app/lib/actions/auth/signup";
import { Input, Button, FieldWrap } from "@/app/components/Ui";

import type { ViewChangeProps } from "@/app/utils/type";

interface SignupViewProps {
  viewChange: ViewChangeProps;
}

const signinDataInit = {
  email: "",
  name: "",
  username: "",
  password: "",
  confirmPassword: ""
};

export default function SignupView({ viewChange }: SignupViewProps) {
  const [signupData, setSignupData] = useState(signinDataInit);

  const [signupState, signupAction, signupPending] = useActionState(
    handleSignup,
    null
  );

  function handleSignupInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    setSignupData((data) => ({ ...data, [e.target.name]: e.target.value }));
  }

  return (
    <form
      action={signupAction}
      className="flex flex-col flex-1 gap-y-4 max-h-fit max-w-[440px]"
    >
      {signupState?.error && <p className="text-center">{signupState.error}</p>}
      <div>
        <h1 className="text-3xl">Set up your account</h1>
        <p className="text-gray-400">
          Choose an email, name, username and password
        </p>
      </div>

      <FieldWrap>
        <label htmlFor="email">Email</label>
        <Input
          placeholder="Email"
          id="email"
          name="email"
          type="email"
          value={signupData.email}
          onChange={handleSignupInputChange}
        />
      </FieldWrap>

      <FieldWrap>
        <label htmlFor="name">Name</label>
        <Input
          placeholder="Full Name"
          id="name"
          name="name"
          type="text"
          value={signupData.name}
          onChange={handleSignupInputChange}
        />
      </FieldWrap>

      <FieldWrap>
        <label htmlFor="username">Username</label>
        <Input
          id="username"
          placeholder="Username"
          name="username"
          type="john123"
          value={signupData.username}
          onChange={handleSignupInputChange}
        />
      </FieldWrap>

      <FieldWrap>
        <label htmlFor="password">Password</label>
        <Input
          placeholder="Password"
          name="password"
          type="password"
          value={signupData.password}
          onChange={handleSignupInputChange}
        />
      </FieldWrap>

      <FieldWrap>
        <label htmlFor="confirmPassword">Password</label>
        <Input
          placeholder="Confirm Password"
          name="confirmPassword"
          type="password"
          value={signupData.confirmPassword}
          onChange={handleSignupInputChange}
        />
      </FieldWrap>

      <Button Icon={LogIn} text="Continue" pending={signupPending} />
    </form>
  );
}
