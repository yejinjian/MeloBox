export type ColorMode = "light" | "dark" | "system";

export type AppearanceSettings = {
  primaryColor: string;
  fontSize: number;
  colorMode: ColorMode;
};

export type ThemeColorPreset = {
  id: string;
  label: string;
  color: string;
};

/** Logo 背景蓝（log-512.png） */
export const DEFAULT_PRIMARY_COLOR = "#269AEC";

/** 推荐主题色：改主题色时会联动背景 / 卡片 / 边框等表面色 */
export const THEME_COLOR_PRESETS: ThemeColorPreset[] = [
  { id: "brand", label: "品牌蓝", color: "#269AEC" },
  { id: "sky", label: "晴空", color: "#3B82F6" },
  { id: "teal", label: "青石", color: "#0D9488" },
  { id: "violet", label: "葡萄", color: "#7C5CFC" },
  { id: "coral", label: "珊瑚", color: "#EA580C" },
  { id: "rose", label: "玫红", color: "#E11D48" },
  { id: "forest", label: "森绿", color: "#16A34A" },
];

/** 字号离散档位：小 / 默认 / 大 / 更大 */
export const FONT_SIZE_STEPS = [14, 16, 18, 20] as const;

export type FontSizeStep = (typeof FONT_SIZE_STEPS)[number];

export const COLOR_MODE_OPTIONS: { value: ColorMode; label: string }[] = [
  { value: "dark", label: "深色" },
  { value: "light", label: "浅色" },
  { value: "system", label: "跟随系统" },
];

export const DEFAULT_APPEARANCE: AppearanceSettings = {
  primaryColor: DEFAULT_PRIMARY_COLOR,
  fontSize: 16,
  colorMode: "system",
};

const STORAGE_KEY = "melobox.appearance";

const HEX_RE = /^#([0-9a-fA-F]{6})$/;

const SURFACE_VARS = [
  "--background",
  "--card",
  "--popover",
  "--secondary",
  "--muted",
  "--accent",
  "--border",
  "--input",
  "--foreground",
  "--card-foreground",
  "--popover-foreground",
  "--secondary-foreground",
  "--accent-foreground",
  "--muted-foreground",
  "--primary",
  "--primary-foreground",
  "--ring",
] as const;

export function isHexColor(value: string): boolean {
  return HEX_RE.test(value.trim());
}

export function normalizeHexColor(value: string, fallback = DEFAULT_PRIMARY_COLOR): string {
  const v = value.trim();
  if (HEX_RE.test(v)) return v.toUpperCase();
  return fallback;
}

export function clampFontSize(n: number): number {
  if ((FONT_SIZE_STEPS as readonly number[]).includes(n)) return n;
  // 兼容旧档位：吸附到最近合法值
  let best: FontSizeStep = DEFAULT_APPEARANCE.fontSize as FontSizeStep;
  let bestDist = Infinity;
  for (const step of FONT_SIZE_STEPS) {
    const d = Math.abs(step - n);
    if (d < bestDist) {
      best = step;
      bestDist = d;
    }
  }
  return best;
}

export function fontSizeStepIndex(size: number): number {
  const clamped = clampFontSize(size);
  return FONT_SIZE_STEPS.indexOf(clamped as FontSizeStep);
}

function normalizeColorMode(value: unknown): ColorMode {
  if (value === "light" || value === "dark" || value === "system") return value;
  return DEFAULT_APPEARANCE.colorMode;
}

export function loadAppearance(): AppearanceSettings {
  if (typeof localStorage === "undefined") return { ...DEFAULT_APPEARANCE };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_APPEARANCE };
    const parsed = JSON.parse(raw) as Partial<AppearanceSettings>;
    return {
      primaryColor: normalizeHexColor(
        typeof parsed.primaryColor === "string" ? parsed.primaryColor : DEFAULT_PRIMARY_COLOR,
      ),
      fontSize: clampFontSize(
        typeof parsed.fontSize === "number" ? parsed.fontSize : DEFAULT_APPEARANCE.fontSize,
      ),
      colorMode: normalizeColorMode(parsed.colorMode),
    };
  } catch {
    return { ...DEFAULT_APPEARANCE };
  }
}

export function saveAppearance(partial: Partial<AppearanceSettings>): AppearanceSettings {
  const next: AppearanceSettings = {
    ...loadAppearance(),
    ...partial,
  };
  next.primaryColor = normalizeHexColor(next.primaryColor);
  next.fontSize = clampFontSize(next.fontSize);
  next.colorMode = normalizeColorMode(next.colorMode);
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }
  return next;
}

function prefersDark(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function resolveDarkClass(colorMode: ColorMode): boolean {
  if (colorMode === "dark") return true;
  if (colorMode === "light") return false;
  return prefersDark();
}

/** Relative luminance for sRGB hex; >0.55 → dark text on that bg. */
export function primaryForeground(hex: string): string {
  const h = normalizeHexColor(hex).slice(1);
  const r = parseInt(h.slice(0, 2), 16) / 255;
  const g = parseInt(h.slice(2, 4), 16) / 255;
  const b = parseInt(h.slice(4, 6), 16) / 255;
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const L = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  return L > 0.55 ? "#063476" : "#F1F6FC";
}

function mix(primary: string, percent: number, base: "white" | "black"): string {
  return `color-mix(in oklab, ${primary} ${percent}%, ${base})`;
}

/** 由主题色推导背景 / 卡片等表面变量（浅色与深色各一套） */
export function themeSurfaceVars(
  primaryHex: string,
  dark: boolean,
): Record<(typeof SURFACE_VARS)[number], string> {
  const primary = normalizeHexColor(primaryHex);
  const onPrimary = primaryForeground(primary);

  if (dark) {
    return {
      "--primary": primary,
      "--primary-foreground": onPrimary,
      "--ring": primary,
      "--background": mix(primary, 16, "black"),
      "--card": mix(primary, 22, "black"),
      "--popover": mix(primary, 22, "black"),
      "--secondary": mix(primary, 28, "black"),
      "--muted": mix(primary, 24, "black"),
      "--accent": mix(primary, 30, "black"),
      "--border": mix(primary, 36, "black"),
      "--input": mix(primary, 36, "black"),
      "--foreground": mix(primary, 12, "white"),
      "--card-foreground": mix(primary, 12, "white"),
      "--popover-foreground": mix(primary, 12, "white"),
      "--secondary-foreground": mix(primary, 12, "white"),
      "--accent-foreground": mix(primary, 12, "white"),
      "--muted-foreground": mix(primary, 42, "white"),
    };
  }

  return {
    "--primary": primary,
    "--primary-foreground": onPrimary,
    "--ring": primary,
    "--background": mix(primary, 7, "white"),
    "--card": mix(primary, 4, "white"),
    "--popover": mix(primary, 4, "white"),
    "--secondary": mix(primary, 12, "white"),
    "--muted": mix(primary, 10, "white"),
    "--accent": mix(primary, 14, "white"),
    "--border": mix(primary, 18, "white"),
    "--input": mix(primary, 18, "white"),
    "--foreground": mix(primary, 62, "black"),
    "--card-foreground": mix(primary, 62, "black"),
    "--popover-foreground": mix(primary, 62, "black"),
    "--secondary-foreground": mix(primary, 62, "black"),
    "--accent-foreground": mix(primary, 62, "black"),
    "--muted-foreground": mix(primary, 40, "black"),
  };
}

export function applyAppearance(settings: AppearanceSettings): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const dark = resolveDarkClass(settings.colorMode);
  root.classList.toggle("dark", dark);

  const surfaces = themeSurfaceVars(settings.primaryColor, dark);
  for (const key of SURFACE_VARS) {
    root.style.setProperty(key, surfaces[key]);
  }
  root.style.setProperty("--app-font-size", `${clampFontSize(settings.fontSize)}px`);
}
