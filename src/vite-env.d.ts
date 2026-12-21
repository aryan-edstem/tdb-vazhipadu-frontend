/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Share of mock API calls that fail, 0–1. Defaults to 0.1 when unset. */
  readonly VITE_MOCK_FAILURE_RATE?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
