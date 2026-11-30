/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_HUB_BASE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
