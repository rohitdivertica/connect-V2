import { Link } from "@tanstack/react-router";
import { cn } from "@/utils/cn";

interface Props {
  email: string;
  password: string;
  isLoading: boolean;
  error: string | null;
  onEmailChange: (v: string) => void;
  onPasswordChange: (v: string) => void;
  onSubmit: () => void;
  onGoogleSignUp: () => void;
}

export function SignUpView({
  email,
  password,
  isLoading,
  error,
  onEmailChange,
  onPasswordChange,
  onSubmit,
  onGoogleSignUp,
}: Props) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#f0f0f0] p-6">
      <div className="flex w-full max-w-[1060px] overflow-hidden rounded-2xl border border-black/5 shadow-sm">
        {/* Left panel */}
        <div className="flex w-full flex-col bg-white px-12 py-10 md:w-[520px] md:shrink-0">
          <div className="flex justify-end">
            <Link
              to="/sign-in"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Log in
            </Link>
          </div>

          <div className="mb-7 mt-6 flex items-center gap-2">
            <VerifyYouLogo />
            <span className="text-sm font-semibold text-foreground">VerifyYou</span>
          </div>

          <h1 className="mb-1.5 text-2xl font-bold tracking-tight text-foreground">
            Create Your Account
          </h1>
          <p className="mb-7 text-sm text-muted-foreground">
            Enter your email below to create your VerifyYou business account.
          </p>

          <div className="flex flex-col gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => onEmailChange(e.target.value)}
                placeholder="you@company.com"
                autoComplete="email"
                disabled={isLoading}
                className={inputCls}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => onPasswordChange(e.target.value)}
                autoComplete="new-password"
                disabled={isLoading}
                onKeyDown={(e) => e.key === "Enter" && onSubmit()}
                className={inputCls}
              />
              <p className="mt-1.5 text-xs text-muted-foreground">
                Must be at least 8 characters long.
              </p>
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <button
              onClick={onSubmit}
              disabled={isLoading || !email || password.length < 8}
              className={primaryBtn}
            >
              {isLoading ? "Creating account…" : "Continue"}
            </button>
          </div>

          <Divider />

          <div className="flex flex-col gap-3">
            <OAuthButton onClick={onGoogleSignUp} disabled={isLoading}>
              <GoogleIcon />
              Sign Up with Google
            </OAuthButton>
          </div>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/sign-in" className="font-medium text-[#3a7d44] hover:underline">
              Log in
            </Link>
          </p>

          <p className="mt-8 text-xs text-muted-foreground">
            By clicking continue, you agree to our{" "}
            <a href="#" className="underline underline-offset-2">Terms of Service</a>
            {" "}and{" "}
            <a href="#" className="underline underline-offset-2">Privacy Policy</a>.
          </p>
        </div>

        {/* Right panel */}
        <div className="relative hidden flex-1 items-center justify-center bg-[#efefef] md:flex">
          <Placeholder />
        </div>
      </div>
    </div>
  );
}

/* ── shared primitives ───────────────────────────────────────────── */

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

function OAuthButton({
  children,
  onClick,
  disabled,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex w-full items-center justify-center gap-2.5 rounded-lg border border-border",
        "bg-white px-4 py-2.5 text-sm font-medium text-foreground",
        "hover:bg-gray-50 transition-colors",
        "disabled:opacity-50 disabled:cursor-not-allowed",
      )}
    >
      {children}
    </button>
  );
}

function Divider() {
  return (
    <div className="my-5 flex items-center gap-3">
      <div className="h-px flex-1 bg-border" />
      <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
        or continue with
      </span>
      <div className="h-px flex-1 bg-border" />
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

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  );
}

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
