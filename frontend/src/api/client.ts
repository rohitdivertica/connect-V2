import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from "axios";
import { API_BASE_URL } from "@/constants";
import { AppError, type AppErrorKind } from "@/features/Errors/AppError";

type RequestConfigWithSkip = InternalAxiosRequestConfig & {
  skipAuth?: boolean;
};

type ClerkWindow = Window & {
  Clerk?: { session?: { getToken: () => Promise<string | null> } | null };
};

async function getAuthToken(): Promise<string | null> {
  return (window as ClerkWindow).Clerk?.session?.getToken() ?? null;
}

async function attachAuth(
  config: InternalAxiosRequestConfig,
): Promise<InternalAxiosRequestConfig> {
  const typed = config as RequestConfigWithSkip;
  if (typed.skipAuth) {
    config.headers.delete("Authorization");
    return config;
  }
  const token = await getAuthToken();
  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  } else {
    config.headers.delete("Authorization");
  }
  return config;
}

function makeClient(baseURL: string): AxiosInstance {
  const instance = axios.create({ baseURL });
  instance.interceptors.request.use(attachAuth);
  return instance;
}

export const api = makeClient(API_BASE_URL);

export interface ApiFailure {
  status: "failure";
  failure_code: string;
  failure_reason?: string;
  failure_reasons?: string[];
  failure_codes?: string[];
}

export type ApiEnvelope<T> = (T & { status: "success" }) | ApiFailure;

export interface AssertApiSuccessOptions {
  area?: string;
  kind?: AppErrorKind;
  message?: string;
  retryPath?: string;
  meta?: Record<string, unknown>;
}

// Throws AppError when the server returned {status:"failure",...}.
// Use at the call site: `const { data } = await api.get(...); assertApiSuccess(data);`
export function assertApiSuccess<T>(
  data: (T & { status: "success" }) | ApiFailure,
  options?: AssertApiSuccessOptions,
): asserts data is T & { status: "success" } {
  if (data.status !== "failure") return;

  const meta: Record<string, unknown> = {
    failure_code: data.failure_code,
    failure_reason: data.failure_reason,
    ...(options?.meta ?? {}),
  };

  throw new AppError({
    area: options?.area ?? "API",
    kind: options?.kind ?? "unexpected",
    message:
      options?.message ??
      data.failure_reason ??
      "We ran into an issue on our end. Please try again.",
    retryPath: options?.retryPath,
    meta,
  });
}

export function buildEndpoint(path: string): string {
  if (!API_BASE_URL) {
    throw new Error("VITE_API_BASE_URL is not set");
  }
  return API_BASE_URL + path;
}
