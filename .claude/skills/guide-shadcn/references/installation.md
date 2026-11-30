# shadcn-vue Installation - Reference

> **shadcn-vue v1.0.4** — built on **Reka UI**, requires **Vue 3.5+**, **Tailwind CSS v4+**.

## New Project Setup

### Vite + Vue 3

```bash
# 1. Create project
npm create vite@latest my-app --template vue-ts

# 2. Install Tailwind CSS v4
npm install tailwindcss @tailwindcss/vite

# 3. Configure path aliases (choose one):

# Option A: vite-tsconfig-paths plugin (recommended)
npm install -D vite-tsconfig-paths

# Option B: manual resolve.alias
npm install -D @types/node
```

**vite.config.ts** (Option A — vite-tsconfig-paths):

```typescript
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [vue(), tailwindcss(), tsconfigPaths()],
});
```

**vite.config.ts** (Option B — manual alias):

```typescript
import path from "node:path";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
```

```bash
# 4. Initialize shadcn-vue
npx shadcn-vue@latest init

# or with defaults (skip prompts)
npx shadcn-vue@latest init --defaults

# or with specific base color
npx shadcn-vue@latest init --base-color zinc

# or init + add components immediately
npx shadcn-vue@latest init button card dialog
```

### Nuxt 4

```bash
# 1. Create project
npm create nuxt@latest

# 2. Add shadcn-nuxt module
npx nuxi@latest module add shadcn-nuxt

# 3. Initialize
npx shadcn-vue@latest init
```

```typescript
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ["shadcn-nuxt"],
  shadcn: {
    /**
     * Prefix for auto-imported components
     * @default "Ui"
     */
    prefix: "",
    /**
     * Directory containing UI components
     * @default "@/components/ui"
     */
    componentDir: "@/components/ui",
  },
});
```

> Nuxt auto-imports components with configured prefix (default `Ui` — e.g. `<UiButton>`).

## Configuration (components.json)

Created by `npx shadcn-vue@latest init` in the project root:

```json
{
  "$schema": "https://shadcn-vue.com/schema.json",
  "style": "new-york",
  "typescript": true,
  "tailwind": {
    "config": "",
    "css": "src/styles/globals.css",
    "baseColor": "neutral",
    "cssVariables": true,
    "prefix": ""
  },
  "aliases": {
    "components": "@/components",
    "composables": "@/composables",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib"
  },
  "iconLibrary": "lucide"
}
```

## CLI Commands

### Adding Components

```bash
# Add a single component
npx shadcn-vue@latest add button

# Add multiple components
npx shadcn-vue@latest add button card dialog

# Add all components
npx shadcn-vue@latest add --all

# Overwrite existing component
npx shadcn-vue@latest add button --overwrite

# List all available components (interactive)
npx shadcn-vue@latest add
```

> CLI automatically resolves dependencies between components and installs required peer packages (class-variance-authority, tailwind-merge, etc.).

### Checking for Updates

```bash
# Check all components for differences with registry
npx shadcn-vue diff

# Check specific component
npx shadcn-vue diff button

# Check multiple
npx shadcn-vue diff button card dialog
```

### Force Re-init

```bash
npx shadcn-vue@latest init --force
```

## Import Pattern

Components are installed locally in your project (not from node_modules):

```typescript
// UI components — from @/components/ui/
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";

// Utils — cn() for class merging
import { cn } from "@/lib/utils";
```

## Key Dependencies (auto-installed)

| Package                     | Purpose                                                   |
| --------------------------- | --------------------------------------------------------- |
| `reka-ui`                   | Headless UI primitives (accessibility, behavior)          |
| `class-variance-authority`  | Component variants (CVA)                                  |
| `tailwind-merge`            | Smart Tailwind class merging                              |
| `clsx`                      | Conditional class names                                   |
| `lucide-vue-next`           | Default icon library                                      |
| `@vee-validate/zod` + `zod` | Form validation (install manually when using forms)       |
| `@tanstack/vue-table`       | Data tables (install manually when using DataTable)       |
| `vaul-vue`                  | Drawer component (install manually when using Drawer)     |
| `embla-carousel-vue`        | Carousel component (install manually when using Carousel) |
