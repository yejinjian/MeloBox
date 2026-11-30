import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_APPEARANCE,
  DEFAULT_PRIMARY_COLOR,
  THEME_COLOR_PRESETS,
  applyAppearance,
  isHexColor,
  loadAppearance,
  normalizeHexColor,
  primaryForeground,
  resolveDarkClass,
  saveAppearance,
  themeSurfaceVars,
} from "@/lib/appearance";

function stubDom(opts?: { dark?: boolean }) {
  const store = new Map<string, string>();
  const classList = {
    _set: new Set<string>(),
    toggle(name: string, force?: boolean) {
      if (force === true) this._set.add(name);
      else if (force === false) this._set.delete(name);
      else if (this._set.has(name)) this._set.delete(name);
      else this._set.add(name);
      return this._set.has(name);
    },
    contains(name: string) {
      return this._set.has(name);
    },
  };
  const style = new Map<string, string>();
  const root = {
    classList,
    style: {
      setProperty(k: string, v: string) {
        style.set(k, v);
      },
      getPropertyValue(k: string) {
        return style.get(k) ?? "";
      },
      cssText: "",
    },
  };

  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    clear: () => store.clear(),
    removeItem: (k: string) => {
      store.delete(k);
    },
  });
  vi.stubGlobal("document", { documentElement: root });
  vi.stubGlobal("window", {
    matchMedia: (query: string) => ({
      matches: Boolean(opts?.dark && query.includes("dark")),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }),
  });
  return { root, store, style };
}

describe("appearance", () => {
  beforeEach(() => {
    stubDom();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("validates and normalizes hex colors", () => {
    expect(isHexColor("#269AEC")).toBe(true);
    expect(isHexColor("#fff")).toBe(false);
    expect(normalizeHexColor("#269aec")).toBe("#269AEC");
    expect(normalizeHexColor("bad")).toBe(DEFAULT_PRIMARY_COLOR);
  });

  it("loads defaults when storage empty", () => {
    expect(loadAppearance()).toEqual(DEFAULT_APPEARANCE);
  });

  it("persists and reloads settings", () => {
    const saved = saveAppearance({
      primaryColor: "#123456",
      fontSize: 18,
      colorMode: "dark",
    });
    expect(saved.primaryColor).toBe("#123456");
    expect(loadAppearance()).toEqual(saved);
  });

  it("snaps invalid font size to nearest of 4 steps", () => {
    expect(saveAppearance({ fontSize: 99 }).fontSize).toBe(20);
    expect(saveAppearance({ fontSize: 10 }).fontSize).toBe(14);
    expect(saveAppearance({ fontSize: 16 }).fontSize).toBe(16);
    expect(saveAppearance({ fontSize: 17 }).fontSize).toBe(16);
  });

  it("picks contrasting primary foreground", () => {
    expect(primaryForeground("#269AEC")).toBe("#F1F6FC");
    expect(primaryForeground("#F1F6FC")).toBe("#063476");
  });

  it("resolves system dark preference", () => {
    stubDom({ dark: true });
    expect(resolveDarkClass("system")).toBe(true);
    expect(resolveDarkClass("light")).toBe(false);
    expect(resolveDarkClass("dark")).toBe(true);
  });

  it("applies css variables and dark class", () => {
    const { root, style } = stubDom();
    applyAppearance({
      primaryColor: "#269AEC",
      fontSize: 14,
      colorMode: "dark",
    });
    expect(style.get("--primary")).toBe("#269AEC");
    expect(style.get("--background")).toContain("color-mix");
    expect(style.get("--background")).toContain("black");
    expect(style.get("--app-font-size")).toBe("14px");
    expect(root.classList.contains("dark")).toBe(true);
  });

  it("exposes curated theme presets including brand blue", () => {
    expect(THEME_COLOR_PRESETS.length).toBeGreaterThanOrEqual(5);
    expect(THEME_COLOR_PRESETS.some((p) => p.color === DEFAULT_PRIMARY_COLOR)).toBe(true);
  });

  it("derives linked light surfaces from theme color", () => {
    const light = themeSurfaceVars("#269AEC", false);
    expect(light["--primary"]).toBe("#269AEC");
    expect(light["--background"]).toBe("color-mix(in oklab, #269AEC 7%, white)");
    expect(light["--card"]).toContain("white");
    const dark = themeSurfaceVars("#269AEC", true);
    expect(dark["--background"]).toContain("black");
  });
});
