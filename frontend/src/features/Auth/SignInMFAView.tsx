import { cn } from "@/utils/cn";

interface Props {
  code: string;
  isLoading: boolean;
  error: string | null;
  onCodeChange: (v: string) => void;
  onVerify: () => void;
  onBack: () => void;
}

export function SignInMFAView({ code, isLoading, error, onCodeChange, onVerify, onBack }: Props) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#f5f5f5] px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#34A853]">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>
          <span className="text-sm font-medium text-foreground">VerifyYou</span>
        </div>

        <div className="rounded-2xl border border-border bg-white px-8 py-8 shadow-sm">
          <h1 className="mb-1 text-center text-2xl font-semibold tracking-tight text-foreground">
            Two-factor auth
          </h1>
          <p className="mb-6 text-center text-sm text-muted-foreground">
            Enter the code from your authenticator app
          </p>

          <div className="flex flex-col gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                Authentication code
              </label>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={code}
                onChange={(e) => onCodeChange(e.target.value.replace(/\D/g, "").slice(0, 6))}
                onKeyDown={(e) => e.key === "Enter" && onVerify()}
                placeholder="000000"
                autoFocus
                disabled={isLoading}
                className={cn(
                  "w-full rounded-lg border border-border bg-white px-3 py-2 text-center text-lg tracking-[0.3em]",
                  "placeholder:text-muted-foreground placeholder:tracking-normal",
                  "focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary",
                  "disabled:opacity-50",
                )}
              />
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <button
              onClick={onVerify}
              disabled={isLoading || code.length < 6}
              className={cn(
                "w-full rounded-full bg-[#34A853] py-2.5 text-sm font-medium text-white",
                "hover:bg-[#2d9248] transition-colors",
                "disabled:opacity-50 disabled:cursor-not-allowed",
              )}
            >
              {isLoading ? "Verifying…" : "Verify"}
            </button>

            <button
              onClick={onBack}
              disabled={isLoading}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              ← Back to sign in
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
