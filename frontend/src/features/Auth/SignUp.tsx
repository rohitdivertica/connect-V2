import { useState } from "react";
import { useSignUp } from "@clerk/clerk-react";
import { useRouter } from "@tanstack/react-router";
import { SignUpView } from "./SignUpView";

export function SignUp() {
  const { signUp, isLoaded } = useSignUp();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    if (!isLoaded || !signUp) return;
    setIsLoading(true);
    setError(null);
    try {
      const result = await signUp.create({ emailAddress: email, password });
      if (result.status === "complete") {
        await router.navigate({ to: "/onboarding" });
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Could not create account. Please try again.";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleOAuth(provider: "oauth_google" | "oauth_microsoft") {
    if (!isLoaded || !signUp) return;
    await signUp.authenticateWithRedirect({
      strategy: provider,
      redirectUrl: `${window.location.origin}/sso-callback`,
      redirectUrlComplete: `${window.location.origin}/onboarding`,
    });
  }

  return (
    <SignUpView
      email={email}
      password={password}
      isLoading={isLoading || !isLoaded}
      error={error}
      onEmailChange={setEmail}
      onPasswordChange={setPassword}
      onSubmit={handleSubmit}
      onGoogleSignUp={() => handleOAuth("oauth_google")}
    />
  );
}
