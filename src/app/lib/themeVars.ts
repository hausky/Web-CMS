export type ThemeVars = Record<string, string>;

export type ThemeVarDef = {
  key: string; // CSS-variabelnavn, f.eks. "--primary"
  label: string;
  description?: string;
};

export const DEFAULT_THEME_VARS: ThemeVars = {
  // Core
  "--background": "#ffffff",
  "--foreground": "oklch(0.145 0 0)",
  "--card": "#ffffff",
  "--card-foreground": "oklch(0.145 0 0)",
  "--popover": "#ffffff",
  "--popover-foreground": "oklch(0.145 0 0)",
  "--primary": "#5B8DBE",
  "--primary-foreground": "#ffffff",
  "--secondary": "#F5F5F0",
  "--secondary-foreground": "#030213",
  "--muted": "#ececf0",
  "--muted-foreground": "#717182",
  "--accent": "#e9ebef",
  "--accent-foreground": "#030213",
  "--destructive": "#d4183d",
  "--destructive-foreground": "#ffffff",
  "--border": "rgba(0, 0, 0, 0.1)",
  "--input": "transparent",
  "--input-background": "#f3f3f5",
  "--switch-background": "#cbced4",
  "--ring": "oklch(0.708 0 0)",

  // Charts
  "--chart-1": "oklch(0.646 0.222 41.116)",
  "--chart-2": "oklch(0.6 0.118 184.704)",
  "--chart-3": "oklch(0.398 0.07 227.392)",
  "--chart-4": "oklch(0.828 0.189 84.429)",
  "--chart-5": "oklch(0.769 0.188 70.08)",

  // Sidebar
  "--sidebar": "oklch(0.985 0 0)",
  "--sidebar-foreground": "oklch(0.145 0 0)",
  "--sidebar-primary": "#5B8DBE",
  "--sidebar-primary-foreground": "oklch(0.985 0 0)",
  "--sidebar-accent": "oklch(0.97 0 0)",
  "--sidebar-accent-foreground": "oklch(0.205 0 0)",
  "--sidebar-border": "oklch(0.922 0 0)",
  "--sidebar-ring": "oklch(0.708 0 0)",

  // Custom (used directly in components)
  "--logo-heart": "#FFE4E1",
  "--logo-outline": "#D4A574",
  "--media-embed-bg": "#121212",
};

export const THEME_VAR_DEFS: ThemeVarDef[] = [
  { key: "--primary", label: "Primærfarge", description: "Brukes på knapper, lenker og markeringer." },
  { key: "--primary-foreground", label: "Tekst på primær", description: "Tekstfarge på primær bakgrunn." },
  { key: "--background", label: "Bakgrunn" },
  { key: "--foreground", label: "Tekstfarge" },
  { key: "--secondary", label: "Sekundær", description: "Bakgrunn på lyse seksjoner." },
  { key: "--secondary-foreground", label: "Tekst på sekundær" },
  { key: "--card", label: "Kort (Card)" },
  { key: "--card-foreground", label: "Tekst på kort" },
  { key: "--muted", label: "Dempet (Muted)" },
  { key: "--muted-foreground", label: "Dempet tekst" },
  { key: "--accent", label: "Aksent" },
  { key: "--accent-foreground", label: "Tekst på aksent" },
  { key: "--border", label: "Kantlinje (Border)" },
  { key: "--ring", label: "Fokus (Ring)" },
  { key: "--input-background", label: "Input-bakgrunn" },
  { key: "--switch-background", label: "Switch-bakgrunn" },
  { key: "--destructive", label: "Feil/Advarsel (Destructive)" },
  { key: "--destructive-foreground", label: "Tekst på feil/advarsel" },
  { key: "--sidebar", label: "Sidebar-bakgrunn" },
  { key: "--sidebar-foreground", label: "Sidebar-tekst" },
  { key: "--sidebar-primary", label: "Sidebar-primær" },
  { key: "--sidebar-primary-foreground", label: "Tekst på sidebar-primær" },
  { key: "--sidebar-accent", label: "Sidebar-aksent" },
  { key: "--sidebar-accent-foreground", label: "Tekst på sidebar-aksent" },
  { key: "--sidebar-border", label: "Sidebar-kantlinje" },
  { key: "--sidebar-ring", label: "Sidebar-fokus" },
  { key: "--chart-1", label: "Diagram 1" },
  { key: "--chart-2", label: "Diagram 2" },
  { key: "--chart-3", label: "Diagram 3" },
  { key: "--chart-4", label: "Diagram 4" },
  { key: "--chart-5", label: "Diagram 5" },
  { key: "--logo-heart", label: "Logo: hjertefyll" },
  { key: "--logo-outline", label: "Logo: omriss" },
  { key: "--media-embed-bg", label: "Media: embed-bakgrunn" },
];

export function mergeThemeVars(base: ThemeVars | undefined, override: ThemeVars | undefined): ThemeVars {
  return {
    ...(base || {}),
    ...(override || {}),
  };
}

export function normalizeThemeVars(input: ThemeVars | null | undefined): ThemeVars | undefined {
  if (!input) return undefined;

  const out: ThemeVars = {};
  for (const [rawKey, value] of Object.entries(input)) {
    const key = rawKey.startsWith("--") ? rawKey : `--${rawKey}`;
    if (typeof value !== "string") continue;
    out[key] = value;
  }
  return out;
}
