import { create } from "zustand";
import { persist } from "zustand/middleware";
export const apps = {
  welcome: "Welcome",
  finder: "Finder",
  about: "About Me",
  terminal: "Terminal",
  notes: "Notes",
  safari: "Safari",
  resume: "Resume",
  photos: "Photos",
  mail: "Mail",
  settings: "System Settings",
  trash: "Trash",
  quick: "Quick View",
};
export type App = keyof typeof apps;
export const ids = Object.keys(apps) as App[];
export const dock = ids.slice(1, -1);
export const shortcuts: [App, string][] = [
  ["about", "About Me"],
  ["finder", "Projects"],
  ["resume", "Resume.pdf"],
  ["notes", "Experience"],
  ["photos", "Certificates"],
  ["mail", "Contact Me"],
];
export const sizes: Record<App, number[]> = {
  welcome: [782, 440],
  quick: [880, 780],
  finder: [920, 574],
  about: [646, 620],
  terminal: [728, 446],
  notes: [940, 548],
  safari: [774, 520],
  resume: [800, 820],
  photos: [800, 510],
  mail: [680, 606],
  settings: [820, 590],
  trash: [510, 340],
};
export type Point = { x: number; y: number };
export type Rect = Point & { width: number; height: number };
export type Mode = "normal" | "max" | "left" | "right";
export type Launcher = "dock" | "desktop" | "home" | "welcome" | "menu";
export type Win = {
  id: App;
  launcher?: Launcher;
  hidden: boolean;
  mode: Mode;
  frame?: Rect;
  target?: string;
  revision: number;
};
type Prefs = {
  theme: "system" | "light" | "dark";
  wall: "sunset" | "himalaya";
  accent: string;
  magnify: boolean;
  reduce: boolean;
  positions: Partial<Record<App, Point>>;
};
const defaults: Prefs = {
  theme: "system",
  wall: "sunset",
  accent: "",
  magnify: true,
  reduce: false,
  positions: {},
};
type State = {
  prefs: Prefs;
  windows: Win[];
  toast: string;
  empty: boolean;
  configure: (p: Partial<Prefs>) => void;
  open: (id: App, target?: string, launcher?: Launcher) => void;
  close: (id: App) => void;
  update: (id: App, v: Partial<Win>) => void;
  maximize: (id: App) => void;
  hideAll: () => void;
  reset: () => void;
  notify: (s: string) => void;
};
let timeout: ReturnType<typeof setTimeout>;
export const useDesk = create<State>()(
  persist(
    (set, get) => ({
      prefs: defaults,
      windows: [],
      toast: "",
      empty: false,
      configure: (p) => set((s) => ({ prefs: { ...s.prefs, ...p } })),
      open: (id, target, launcher) =>
        set((s) => {
          const w = s.windows.find((v) => v.id === id);
          if (w && !w.hidden && s.windows.at(-1) === w && target === undefined)
            return s;
          const next: Win = {
            id,
            launcher,
            mode: "normal",
            revision: 0,
            ...w,
            hidden: false,
          };
          if (target !== undefined) {
            next.target = target;
            next.revision++;
          }
          return { windows: [...s.windows.filter((v) => v.id !== id), next] };
        }),
      close: (id) =>
        set((s) => ({ windows: s.windows.filter((v) => v.id !== id) })),
      update: (id, patch) =>
        set((s) => ({
          windows: s.windows.map((w) => (w.id === id ? { ...w, ...patch } : w)),
        })),
      maximize: (id) =>
        get().update(id, {
          mode:
            get().windows.find((w) => w.id === id)?.mode === "max"
              ? "normal"
              : "max",
        }),
      hideAll: () =>
        set((s) => ({
          windows: s.windows.map((w) => ({ ...w, hidden: true })),
        })),
      reset: () => {
        get().configure({ positions: {} });
        set((s) => ({
          windows: s.windows.map((w) => ({
            ...w,
            frame: undefined,
            mode: "normal",
          })),
        }));
        get().notify("Desktop layout reset");
      },
      notify: (toast) => {
        clearTimeout(timeout);
        set({ toast });
        timeout = setTimeout(() => set({ toast: "" }), 3400);
      },
    }),
    {
      name: "ar-desktop-v1",
      skipHydration: true,
      partialize: (s) => ({ prefs: s.prefs }),
    },
  ),
);
export const desk = useDesk.getState();
export async function copy(value: string) {
  try {
    await navigator.clipboard.writeText(value);
    desk.notify("Copied to clipboard");
  } catch {
    desk.notify("Clipboard unavailable. Select the text to copy it manually.");
  }
}
export const active = (windows: Win[]) =>
  windows.findLast((w) => !w.hidden)?.id;
export const toggleTheme = () =>
  desk.configure({
    theme: document.querySelector(".desktop")?.classList.contains("dark")
      ? "light"
      : "dark",
  });
export const clamp = (n: number, max: number, min = 0) =>
  Math.max(min, Math.min(max, n));
export function bounds(w: Win, W: number, H: number): Rect {
  if (w.mode === "max" || W < 700) return { x: 0, y: 0, width: W, height: H };
  if (w.mode !== "normal")
    return { x: w.mode === "left" ? 0 : W / 2, y: 0, width: W / 2, height: H };
  const [sw, sh] = sizes[w.id];
  const width = Math.min(
    w.frame?.width ?? sw,
    W - (w.id === "welcome" && W >= 812 ? 196 : 32),
  );
  const height = Math.min(
    w.frame?.height ?? (w.id === "welcome" && width < 760 ? 478 : sh),
    H - 20,
  );
  return {
    width,
    height,
    x: clamp(w.frame?.x ?? (W - width) / 2, W - width),
    y: clamp(w.frame?.y ?? (H - height) * 0.49, H - height),
  };
}
