import { cn } from "@/utils/cn";

const ROLES = [
  "Founder / CEO",
  "Engineering",
  "Product",
  "Operations",
  "Compliance / Legal",
  "Other",
];

interface Props {
  fullName: string;
  businessName: string;
  website: string;
  role: string;
  isLoading: boolean;
  error: string | null;
  onFullNameChange: (v: string) => void;
  onBusinessNameChange: (v: string) => void;
  onWebsiteChange: (v: string) => void;
  onRoleChange: (v: string) => void;
  onContinue: () => void;
  onBack: () => void;
}

export function OnboardingBusinessView({
  fullName,
  businessName,
  website,
  role,
  isLoading,
  error,
  onFullNameChange,
  onBusinessNameChange,
  onWebsiteChange,
  onRoleChange,
  onContinue,
  onBack,
}: Props) {
  const canContinue = fullName.trim() && businessName.trim() && website.trim();

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[#f0f0f0] p-6">
      <div className="flex w-full max-w-[1060px] overflow-hidden rounded-2xl border border-black/5 shadow-sm">
        {/* Left panel */}
        <div className="flex w-full flex-col bg-white px-12 py-10 md:w-[520px] md:shrink-0">
          <button
            onClick={onBack}
            className="flex w-fit items-center gap-2 text-sm text-foreground"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-white hover:bg-gray-50 transition-colors">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </span>
            Back
          </button>

          <div className="mt-8">
            <h1 className="mb-1.5 text-2xl font-bold tracking-tight text-foreground">
              Get started with VerifyYou<br />for business
            </h1>
            <p className="mb-8 text-sm text-muted-foreground">
              Fill in the form below to create your account.
            </p>

            <div className="flex flex-col gap-5">
              <Field label="Full Name">
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => onFullNameChange(e.target.value)}
                  placeholder="John Doe"
                  disabled={isLoading}
                  className={inputCls}
                />
              </Field>

              <Field label="Business Name">
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => onBusinessNameChange(e.target.value)}
                  placeholder="ACME"
                  disabled={isLoading}
                  className={inputCls}
                />
              </Field>

              <Field label="Business Website" hint="for integration">
                <input
                  type="text"
                  value={website}
                  onChange={(e) => onWebsiteChange(e.target.value)}
                  placeholder="acme.com"
                  disabled={isLoading}
                  className={inputCls}
                />
              </Field>

              <Field label="What's your role?" hint="optional">
                <div className="relative">
                  <select
                    value={role}
                    onChange={(e) => onRoleChange(e.target.value)}
                    disabled={isLoading}
                    className={cn(inputCls, "appearance-none pr-8")}
                  >
                    <option value="">Select a role</option>
                    {ROLES.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                  <svg className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </div>
              </Field>

              {error && <p className="text-sm text-destructive">{error}</p>}

              <button
                onClick={onContinue}
                disabled={isLoading || !canContinue}
                className={primaryBtn}
              >
                {isLoading ? "Saving…" : "Continue"}
              </button>
            </div>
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

      <ProgressDots total={2} current={0} />
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label className="text-sm font-medium text-foreground">{label}</label>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

const inputCls = cn(
  "w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm",
  "placeholder:text-muted-foreground",
  "focus:outline-none focus:ring-2 focus:ring-[#3a7d44]/20 focus:border-[#3a7d44]",
  "disabled:opacity-50",
);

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
