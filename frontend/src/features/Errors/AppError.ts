export type AppErrorKind =
  | "unexpected"
  | "not_found"
  | "unauthorized"
  | "forbidden"
  | "validation"
  | "network"
  | "timeout"
  | "conflict";

export interface AppErrorOptions {
  area: string;
  kind: AppErrorKind;
  message: string;
  retryPath?: string;
  cause?: unknown;
  meta?: Record<string, unknown>;
}

export class AppError extends Error {
  public readonly area: string;
  public readonly kind: AppErrorKind;
  public readonly retryPath?: string;
  public readonly meta?: Record<string, unknown>;

  constructor(opts: AppErrorOptions) {
    super(opts.message, opts.cause !== undefined ? { cause: opts.cause } : undefined);
    this.name = "AppError";
    this.area = opts.area;
    this.kind = opts.kind;
    this.retryPath = opts.retryPath;
    this.meta = opts.meta;
  }
}

export function isAppError(value: unknown): value is AppError {
  return value instanceof AppError;
}
