import { useState } from "react";
import { useOrganizationList, useSignUp, useUser } from "@clerk/clerk-react";
import { useRouter } from "@tanstack/react-router";
import { SignUpView } from "./SignUpView";
import { OnboardingVerifyView } from "./OnboardingVerifyView";
import { OnboardingBusinessView } from "./OnboardingBusinessView";
import { OnboardingPlanView } from "./OnboardingPlanView";
import type { Plan } from "./OnboardingPlanView";

type Step = "account" | "verify" | "business" | "plan";

interface BusinessData {
  fullName: string;
  businessName: string;
  website: string;
  role: string;
}

function clerkMsg(err: unknown, fallback: string): string {
  const e = err as { errors?: { message: string }[] };
  return e?.errors?.[0]?.message ?? (err instanceof Error ? err.message : fallback);
}

export function Onboarding() {
  const { signUp, isLoaded } = useSignUp();
  const { user } = useUser();
  const { createOrganization, setActive } = useOrganizationList();
  const router = useRouter();

  const [step, setStep] = useState<Step>("account");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [business, setBusiness] = useState<BusinessData>({
    fullName: "",
    businessName: "",
    website: "",
    role: "",
  });
  const [plan, setPlan] = useState<Plan>("basic");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreateAccount() {
    if (!isLoaded || !signUp) return;
    setIsLoading(true);
    setError(null);
    try {
      const result = await signUp.create({ emailAddress: email, password });
      if (result.status === "complete") {
        setStep("business");
      } else {
        await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
        setStep("verify");
      }
    } catch (err) {
      setError(clerkMsg(err, "Could not create account. Please try again."));
    } finally {
      setIsLoading(false);
    }
  }

  async function handleVerify() {
    if (!isLoaded || !signUp) return;
    setIsLoading(true);
    setError(null);
    try {
      const result = await signUp.attemptEmailAddressVerification({ code });
      if (result.status === "complete") {
        setStep("business");
      } else {
        setError("Verification incomplete. Please try again.");
      }
    } catch (err) {
      setError(clerkMsg(err, "Invalid code. Please try again."));
    } finally {
      setIsLoading(false);
    }
  }

  async function handleResend() {
    if (!signUp) return;
    setError(null);
    try {
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
    } catch (err) {
      setError(clerkMsg(err, "Could not resend code."));
    }
  }

  async function handleOAuth(provider: "oauth_google") {
    if (!isLoaded || !signUp) return;
    await signUp.authenticateWithRedirect({
      strategy: provider,
      redirectUrl: `${window.location.origin}/sso-callback`,
      redirectUrlComplete: `${window.location.origin}/dashboard`,
    });
  }

  async function handleFinish() {
    setIsLoading(true);
    setError(null);
    try {
      const metadata = {
        businessName: business.businessName,
        website: business.website,
        role: business.role,
        plan,
        onboardingComplete: true,
      };

      if (user) {
        await user.update({
          firstName: business.fullName.split(" ")[0] ?? business.fullName,
          lastName: business.fullName.split(" ").slice(1).join(" ") || undefined,
          unsafeMetadata: metadata,
        });
      } else if (signUp) {
        try {
          await signUp.update({ unsafeMetadata: metadata });
        } catch (updateErr) {
          // Clerk returns an empty body when updating a completed signup; the
          // SDK tries response.json() on it and throws. The write still succeeds.
          const msg = updateErr instanceof Error ? updateErr.message : String(updateErr);
          if (!msg.includes("Unexpected end") && !msg.includes("json")) throw updateErr;
        }
      }

      if (createOrganization && setActive && business.businessName) {
        const org = await createOrganization({ name: business.businessName });
        await setActive({ organization: org.id });
      }

      await router.navigate({ to: "/dashboard" });
    } catch (err) {
      setError(clerkMsg(err, "Could not save your details. Please try again."));
    } finally {
      setIsLoading(false);
    }
  }

  if (step === "account") {
    return (
      <SignUpView
        email={email}
        password={password}
        isLoading={isLoading || !isLoaded}
        error={error}
        onEmailChange={setEmail}
        onPasswordChange={setPassword}
        onSubmit={handleCreateAccount}
        onGoogleSignUp={() => handleOAuth("oauth_google")}
      />
    );
  }

  if (step === "verify") {
    return (
      <OnboardingVerifyView
        email={email}
        code={code}
        isLoading={isLoading}
        error={error}
        onCodeChange={setCode}
        onVerify={handleVerify}
        onResend={handleResend}
        onBack={() => { setCode(""); setError(null); setStep("account"); }}
      />
    );
  }

  if (step === "business") {
    return (
      <OnboardingBusinessView
        fullName={business.fullName}
        businessName={business.businessName}
        website={business.website}
        role={business.role}
        isLoading={isLoading}
        error={error}
        onFullNameChange={(v) => setBusiness((s) => ({ ...s, fullName: v }))}
        onBusinessNameChange={(v) => setBusiness((s) => ({ ...s, businessName: v }))}
        onWebsiteChange={(v) => setBusiness((s) => ({ ...s, website: v }))}
        onRoleChange={(v) => setBusiness((s) => ({ ...s, role: v }))}
        onContinue={() => { setError(null); setStep("plan"); }}
        onBack={() => setStep("verify")}
      />
    );
  }

  return (
    <OnboardingPlanView
      selected={plan}
      isLoading={isLoading}
      error={error}
      onSelect={setPlan}
      onContinue={handleFinish}
      onBack={() => setStep("business")}
    />
  );
}
