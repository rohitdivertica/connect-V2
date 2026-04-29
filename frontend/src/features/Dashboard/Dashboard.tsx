import { useClerk, useUser, useOrganizationList } from "@clerk/clerk-react";
import { useRouter } from "@tanstack/react-router";
import { DashboardView } from "./DashboardView";
import { DashboardHome } from "./DashboardHome";

export function Dashboard() {
  const { user, isLoaded } = useUser();
  const { userMemberships } = useOrganizationList({ userMemberships: true });
  const { signOut } = useClerk();
  const router = useRouter();

  async function handleSignOut() {
    await signOut();
    await router.navigate({ to: "/sign-in" });
  }

  if (!isLoaded) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-border border-t-[#3a7d44]" />
      </div>
    );
  }

  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "User";
  const email = user?.primaryEmailAddress?.emailAddress ?? "";
  const orgName =
    userMemberships?.data?.[0]?.organization?.name
    ?? (user?.unsafeMetadata?.businessName as string)
    ?? "";
  const plan = (user?.unsafeMetadata?.plan as string) || "Basic";

  return (
    <DashboardView
      companyName={orgName}
      companyPlan={plan.charAt(0).toUpperCase() + plan.slice(1)}
      userName={fullName}
      userEmail={email}
      onSignOut={handleSignOut}
    >
      <DashboardHome />
    </DashboardView>
  );
}
