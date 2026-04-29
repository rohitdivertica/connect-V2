export const APP_NAME = "VerifyYou";
export const APP_DESCRIPTION = "A VerifyYou service";

export const IS_DEV = import.meta.env.DEV;
export const IS_PROD = import.meta.env.PROD;

export const APP_ENV = import.meta.env.VITE_APP_ENV ?? "local";
export const APP_VERSION = import.meta.env.VITE_APP_VERSION ?? "dev";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "/api";

export const SENTRY_DSN = import.meta.env.VITE_SENTRY_DSN;

export const CLERK_PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string;
