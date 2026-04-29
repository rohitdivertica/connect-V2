import { useEffect, useState } from "react";
import { useSignIn, useClerk, useUser } from "@clerk/clerk-react";
import { SignInView } from "./SignInView";
import { SignInMFAView } from "./SignInMFAView";

export function SignIn() {
  const { signIn, isLoaded } = useSignIn();
  const { setActive } = useClerk();
  const { isSignedIn } = useUser();

  useEffect(() => {
    if (isSignedIn) window.location.href = "/dashboard";
  }, [isSignedIn]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [step, setStep] = useState<"credentials" | "mfa">("credentials");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    if (!isLoaded || !signIn) return;
    setIsLoading(true);
    setError(null);
    try {
      const result = await signIn.create({ identifier: email, password });
      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
        window.location.href = "/dashboard";
      } else if (result.status === "needs_second_factor") {
        setStep("mfa");
      } else {
        setError(`Sign-in incomplete (status: ${result.status}). Please try again.`);
      }
    } catch (err: unknown) {
      const clerkErr = err as { errors?: { message: string; code?: string }[] };
      if (clerkErr?.errors?.[0]?.code === "session_exists") {
        window.location.href = "/dashboard";
        return;
      }
      const msg =
        clerkErr?.errors?.[0]?.message ??
        (err instanceof Error ? err.message : "Invalid email or password.");
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleMFA() {
    if (!isLoaded || !signIn) return;
    setIsLoading(true);
    setError(null);
    try {
      const result = await signIn.attemptSecondFactor({
        strategy: "totp",
        code: mfaCode,
      });
      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
        window.location.href = "/dashboard";
      } else {
        setError("Verification incomplete. Please try again.");
      }
    } catch (err: unknown) {
      const clerkErr = err as { errors?: { message: string }[] };
      const msg =
        clerkErr?.errors?.[0]?.message ??
        (err instanceof Error ? err.message : "Invalid code. Please try again.");
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleOAuth(provider: "oauth_google" | "oauth_microsoft") {
    if (!isLoaded || !signIn) return;
    await signIn.authenticateWithRedirect({
      strategy: provider,
      redirectUrl: `${window.location.origin}/sso-callback`,
      redirectUrlComplete: `${window.location.origin}/dashboard`,
    });
  }

  if (step === "mfa") {
    return (
      <SignInMFAView
        code={mfaCode}
        isLoading={isLoading}
        error={error}
        onCodeChange={setMfaCode}
        onVerify={handleMFA}
        onBack={() => { setStep("credentials"); setMfaCode(""); setError(null); }}
      />
    );
  }

  return (
    <SignInView
      email={email}
      password={password}
      isLoading={isLoading || !isLoaded}
      error={error}
      onEmailChange={setEmail}
      onPasswordChange={setPassword}
      onSubmit={handleSubmit}
      onGoogleSignIn={() => handleOAuth("oauth_google")}
    />
  );
}
