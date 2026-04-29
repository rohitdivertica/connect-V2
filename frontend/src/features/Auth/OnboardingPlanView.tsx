import { cn } from "@/utils/cn";

export type Plan = "basic" | "pro" | "enterprise";

const PLANS: { id: Plan; name: string; description: string; price?: string; cta?: string }[] = [
  {
    id: "basic",
    name: "Basic",
    description: "1,000 verifications/month, 1 seat, 30-day log retention, soft-fail at-limit behavior",
    price: "$0 per month",
  },
  {
    id: "pro",
    name: "Pro",
    description: "10,000 verifications/month, 5 seats, $0.015 per additional verification, 90-day log retention, overage billed or opt-in soft-fail, priority email support",
    price: "$99 per month",
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "Custom verifications/month and volume discounting, unlimited seats and verified domains, 1+ year log retention, custom at-limit thresholds, dedicated SLA support, SSO, audit logs, custom roles",
    cta: "Contact sales",
  },
];

interface Props {
  selected: Plan;
  isLoading: boolean;
  error: string | null;
  onSelect: (plan: Plan) => void;
  onContinue: () => void;
  onBack: () => void;
}

export function OnboardingPlanView({
  selected,
  isLoading,
  error,
  onSelect,
  onContinue,
  onBack,
}: Props) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[#f0f0f0] p-6">
      <div className="flex w-full max-w-[1060px] overflow-hidden rounded-2xl border border-black/5 shadow-sm">
        {/* Left panel */}
        <div className="flex w-full flex-col bg-white px-12 py-10 md:w-[520px] md:shrink-0">
          <div className="flex items-center justify-between">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-sm text-foreground"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-white hover:bg-gray-50 transition-colors">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 12H5M12 19l-7-7 7-7" />
                </svg>
              </span>
              Back
            </button>
            <a href="#" className="text-sm font-medium text-[#3a7d44] hover:underline">
              Pricing Table
            </a>
          </div>

          <div className="mt-8">
            <h1 className="mb-1.5 text-2xl font-bold tracking-tight text-foreground">
              Choose your VerifyYou plan
            </h1>
            <p className="mb-7 text-sm text-muted-foreground">
              Personalize your experience by selecting the plan that best fits your business needs.
            </p>

            <div className="flex flex-col gap-3">
              {PLANS.map((plan) => (
                <button
                  key={plan.id}
                  onClick={() => onSelect(plan.id)}
                  disabled={isLoading}
                  className={cn(
                    "w-full rounded-xl border-2 p-4 text-left transition-colors",
                    selected === plan.id
                      ? "border-[#3a7d44] bg-white"
                      : "border-border bg-white hover:border-muted-foreground/30",
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <p className="mb-1 text-sm font-semibold text-foreground">{plan.name}</p>
                      <p className="text-xs leading-relaxed text-muted-foreground">{plan.description}</p>
                      {(plan.price ?? plan.cta) && (
                        <span className="mt-3 inline-block rounded-md border border-border px-2.5 py-1 text-xs font-medium text-foreground">
                          {plan.price ?? plan.cta}
                        </span>
                      )}
                    </div>
                    <RadioDot checked={selected === plan.id} />
                  </div>
                </button>
              ))}
            </div>

            {error && <p className="mt-4 text-sm text-destructive">{error}</p>}

            <button
              onClick={onContinue}
              disabled={isLoading}
              className={cn(primaryBtn, "mt-6")}
            >
              {isLoading ? "Saving…" : "Continue"}
            </button>
          </div>
        </div>

        {/* Right panel */}
        <div className="relative hidden flex-1 bg-[#efefef] md:flex">
          <div className="absolute right-6 top-6 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#3a7d44]">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </div>
            <span className="text-sm font-semibold text-foreground">VerifyYou</span>
          </div>
          <div className="flex flex-1 items-center justify-center">
            <Placeholder />
          </div>
        </div>
      </div>

      <ProgressDots total={2} current={1} />
    </div>
  );
}

function RadioDot({ checked }: { checked: boolean }) {
  return (
    <div className={cn(
      "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
      checked ? "border-[#3a7d44]" : "border-border",
    )}>
      {checked && <div className="h-2 w-2 rounded-full bg-[#3a7d44]" />}
    </div>
  );
}

const primaryBtn = cn(
  "w-full rounded-full bg-[#3a7d44] py-2.5 text-sm font-medium text-white",
  "hover:bg-[#2f6637] transition-colors",
  "disabled:opacity-50 disabled:cursor-not-allowed",
);

function Placeholder() {
  return (
    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#e0e0e0]">
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#aaaaaa" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <polyline points="21 15 16 10 5 21" />
      </svg>
    </div>
  );
}

function ProgressDots({ total, current }: { total: number; current: number }) {
  return (
    <div className="mt-5 flex justify-center gap-2">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={cn(
            "h-1.5 w-1.5 rounded-full transition-colors",
            i === current ? "bg-foreground" : "bg-foreground/25",
          )}
        />
      ))}
    </div>
  );
}
