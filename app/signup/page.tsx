import {
  GithubSignInButton,
  GoogleSignInButton
} from "../components/GithubButton";

export default function SignupPage() {
  return (
    <div>
      <GithubSignInButton />
      <GoogleSignInButton />
    </div>
  );
}
