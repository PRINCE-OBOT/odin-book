"use client";

import { LogIn } from "lucide-react";
import { useActionState, useState } from "react";

import { handleSignup } from "@/app/lib/actions/auth/signup";
import { Input, Button, FieldWrap, FieldError } from "@/app/components/Ui";

import { XLogo } from "@/app/components/SvgIcon";
import { signupSchema } from "@/app/lib/validation/auth";

const signinDataInit = {
  email: "",
  name: "",
  username: "",
  password: "",
  confirmPassword: ""
};

const signupErrorInit = {
  email: "",
  name: "",
  username: "",
  password: "",
  confirmPassword: ""
};

export default function Signup() {
  const [signupData, setSignupData] = useState(signinDataInit);
  const [signupError, setSignupError] = useState(signupErrorInit);

  const [signupState, signupAction, signupPending] = useActionState(
    handleSignup,
    null
  );

  function handleSignupInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    setSignupData((data) => ({ ...data, [e.target.name]: e.target.value }));
  }

  function handleSignupForm() {
    const parsed = signupSchema.safeParse(signupData);

    if (!parsed.success) {
      setSignupError({ ...signupErrorInit });

      const issues = parsed.error.issues;
      const passwordIssues = issues
        .filter((issue) => issue.path[0] === "password")
        .map((issue) => issue.message)
        .join(", ");

      if (passwordIssues) {
        setSignupError((data) => ({
          ...data,
          password: `Password must contain ${passwordIssues}`
        }));
      }

      issues
        .filter((issue) => issue.path[0] !== "password")
        .forEach((issue) => {
          setSignupError((data) => ({
            ...data,
            [issue.path[0]]: issue.message
          }));
        });
    }
  }

  return (
    <form
      onSubmit={handleSignupForm}
      action={signupAction}
      className="flex flex-col flex-1 gap-y-4 max-h-fit max-w-[440px]"
    >
      <div>
        <div className="py-10">
          <XLogo width='w-ssm' />
        </div>
        <h1 className="text-3xl">Set up your account</h1>
        <p className="text-gray-400">
          Choose an email, name, username and password
        </p>
      </div>

      <FieldWrap>
        {signupError.email && <FieldError message={signupError.email} />}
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
        {signupError.name && <FieldError message={signupError.name} />}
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
        {signupError.username && <FieldError message={signupError.username} />}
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
        {signupError.password && <FieldError message={signupError.password} />}
        <label htmlFor="password">Password</label>
        <Input
          placeholder="Password"
          id="password"
          name="password"
          type="password"
          value={signupData.password}
          onChange={handleSignupInputChange}
        />
      </FieldWrap>

      <FieldWrap>
        {signupError.confirmPassword && (
          <FieldError message={signupError.confirmPassword} />
        )}
        <label htmlFor="confirmPassword">Confirm Password</label>
        <Input
          placeholder="Confirm Password"
          id="confirmPassword"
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
