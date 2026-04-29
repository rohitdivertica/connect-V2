import { cn } from "@/utils/cn";

interface Props {
  email: string;
  code: string;
  isLoading: boolean;
  error: string | null;
  onCodeChange: (v: string) => void;
  onVerify: () => void;
  onResend: () => void;
  onBack: () => void;
}

export function OnboardingVerifyView({
  email,
  code,
  isLoading,
  error,
  onCodeChange,
  onVerify,
  onResend,
  onBack,
}: Props) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#f0f0f0] p-6">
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
            <div className="mb-6 flex items-center gap-2">
              <VerifyYouLogo />
              <span className="text-sm font-semibold text-foreground">VerifyYou</span>
            </div>

            <h1 className="mb-1.5 text-2xl font-bold tracking-tight text-foreground">
              Check your email
            </h1>
            <p className="mb-7 text-sm text-muted-foreground">
              We sent a 6-digit code to <span className="font-medium text-foreground">{email}</span>. Enter it below to continue.
            </p>

            <div className="flex flex-col gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  Verification code
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={code}
                  onChange={(e) => onCodeChange(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="000000"
                  autoComplete="one-time-code"
                  disabled={isLoading}
                  onKeyDown={(e) => e.key === "Enter" && code.length === 6 && onVerify()}
                  className={cn(
                    "w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm tracking-widest",
                    "placeholder:text-muted-foreground placeholder:tracking-normal",
                    "focus:outline-none focus:ring-2 focus:ring-[#3a7d44]/20 focus:border-[#3a7d44]",
                    "disabled:opacity-50",
                  )}
                />
              </div>

              {error && <p className="text-sm text-destructive">{error}</p>}

              <button
                onClick={onVerify}
                disabled={isLoading || code.length !== 6}
                className={cn(
                  "w-full rounded-full bg-[#3a7d44] py-2.5 text-sm font-medium text-white",
                  "hover:bg-[#2f6637] transition-colors",
                  "disabled:opacity-50 disabled:cursor-not-allowed",
                )}
              >
                {isLoading ? "Verifying…" : "Continue"}
              </button>

              <p className="text-center text-sm text-muted-foreground">
                Didn't receive it?{" "}
                <button
                  onClick={onResend}
                  disabled={isLoading}
                  className="font-medium text-[#3a7d44] hover:underline disabled:opacity-50"
                >
                  Resend code
                </button>
              </p>
            </div>
          </div>
        </div>

        {/* Right panel */}
        <div className="relative hidden flex-1 items-center justify-center bg-[#efefef] md:flex">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#e0e0e0]">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#aaaaaa" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
              <polyline points="22,6 12,13 2,6" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

function VerifyYouLogo() {
  return (
    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#3a7d44]">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    </div>
  );
}
