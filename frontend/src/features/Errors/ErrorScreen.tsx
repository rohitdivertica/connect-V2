import type { ErrorComponentProps } from "@tanstack/react-router";
import { Link, useNavigate } from "@tanstack/react-router";
import { isAxiosError } from "axios";
import { AppError, type AppErrorKind } from "./AppError";
import { cn } from "@/utils/cn";

const COPY: Record<AppErrorKind, { headline: string; icon: string }> = {
  unexpected: { headline: "Something went wrong", icon: "!" },
  not_found: { headline: "Not found", icon: "?" },
  unauthorized: { headline: "Sign in required", icon: "\u{1F512}" },
  forbidden: { headline: "Access denied", icon: "\u{1F6AB}" },
  validation: { headline: "That doesn't look right", icon: "!" },
  network: { headline: "Network problem", icon: "\u{1F4F6}" },
  timeout: { headline: "This is taking too long", icon: "⏱" },
  conflict: { headline: "Something changed", icon: "!" },
};

interface ResolvedError {
  kind: AppErrorKind;
  headline: string;
  icon: string;
  message: string;
  retryPath?: string;
  debug?: {
    name: string;
    stack?: string;
    extra?: Record<string, unknown>;
  };
}

function axiosStatusToKind(status: number | undefined): AppErrorKind {
  if (status === 404) return "not_found";
  if (status === 401) return "unauthorized";
  if (status === 403) return "forbidden";
  if (status === 409) return "conflict";
  if (status === 422) return "validation";
  if (status === 408) return "timeout";
  if (status !== undefined && status >= 500) return "unexpected";
  return "network";
}

function resolveError(error: unknown): ResolvedError {
  if (error instanceof AppError) {
    return {
      kind: error.kind,
      headline: COPY[error.kind].headline,
      icon: COPY[error.kind].icon,
      message: error.message,
      retryPath: error.retryPath,
      debug: {
        name: `AppError[${error.area}/${error.kind}]`,
        stack: error.stack,
        extra: error.meta,
      },
    };
  }

  if (isAxiosError(error)) {
    const kind = axiosStatusToKind(error.response?.status);
    const data = error.response?.data;
    const detail =
      typeof data === "object" && data !== null && "detail" in data && typeof (data as { detail: unknown }).detail === "string"
        ? (data as { detail: string }).detail
        : undefined;
    return {
      kind,
      headline: COPY[kind].headline,
      icon: COPY[kind].icon,
      message: detail ?? error.message,
      debug: {
        name: `AxiosError[${error.response?.status ?? "no-response"}]`,
        stack: error.stack,
        extra: { url: error.config?.url, body: data },
      },
    };
  }

  if (error instanceof Error) {
    return {
      kind: "unexpected",
      headline: COPY.unexpected.headline,
      icon: COPY.unexpected.icon,
      message: error.message || "An unexpected error occurred.",
      debug: { name: error.name, stack: error.stack },
    };
  }

  return {
    kind: "unexpected",
    headline: COPY.unexpected.headline,
    icon: COPY.unexpected.icon,
    message: "An unexpected error occurred.",
    debug: { name: "unknown", extra: { raw: String(error) } },
  };
}

export function ErrorScreen({ error, reset }: ErrorComponentProps) {
  const resolved = resolveError(error);
  const navigate = useNavigate();

  const handleRetry = () => {
    if (resolved.retryPath) {
      void navigate({ to: resolved.retryPath });
    }
    reset();
  };

  return (
    <main
      role="alert"
      className="flex min-h-dvh items-center justify-center bg-background p-6 text-foreground"
    >
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-8 shadow-sm">
        <div
          className={cn(
            "mb-4 inline-flex h-10 w-10 items-center justify-center rounded-full text-lg",
            resolved.kind === "unexpected" || resolved.kind === "conflict"
              ? "bg-destructive/10 text-destructive"
              : "bg-muted text-muted-foreground",
          )}
          aria-hidden
        >
          {resolved.icon}
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">
          {resolved.headline}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{resolved.message}</p>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background"
          >
            Try again
          </button>
          <Link
            to="/"
            className="inline-flex h-9 items-center rounded-md border border-border bg-background px-4 text-sm font-medium text-foreground transition hover:bg-muted focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background"
          >
            Go home
          </Link>
        </div>

        {import.meta.env.DEV && resolved.debug && (
          <details className="mt-6 rounded-md border border-border bg-muted/50 p-3 text-left text-xs">
            <summary className="cursor-pointer font-mono text-muted-foreground">
              {resolved.debug.name}
            </summary>
            {resolved.debug.extra && (
              <pre className="mt-2 overflow-auto whitespace-pre-wrap text-[10px] text-muted-foreground">
                {JSON.stringify(resolved.debug.extra, null, 2)}
              </pre>
            )}
            {resolved.debug.stack && (
              <pre className="mt-2 overflow-auto whitespace-pre-wrap text-[10px] text-muted-foreground">
                {resolved.debug.stack}
              </pre>
            )}
          </details>
        )}
      </div>
    </main>
  );
}
