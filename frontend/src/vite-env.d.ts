/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_APP_ENV?: string;
  readonly VITE_APP_VERSION?: string;
  readonly VITE_SENTRY_DSN?: string;
  // Firebase web config. These are only read when the project was scaffolded
  // with auth_provider=google_firebase; declared unconditionally so the types
  // exist regardless. Not secrets.
  readonly VITE_FIREBASE_API_KEY?: string;
  readonly VITE_FIREBASE_AUTH_DOMAIN?: string;
  readonly VITE_FIREBASE_PROJECT_ID?: string;
  readonly VITE_FIREBASE_APP_ID?: string;
  // Add your custom VITE_* env vars here. They must start with VITE_ to be
  // exposed to the client bundle by Vite. After adding one here, also export
  // a typed constant from `src/constants.ts` — don't read `import.meta.env`
  // directly in feature code.
}
