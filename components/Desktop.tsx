"use client";
import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { Startup } from "./Startup";
import {
  Search,
  Moon,
  Sun,
  PanelsTopLeft,
  ToggleLeft,
  ToggleRight,
  ChevronRight,
  ChevronLeft,
  Check,
} from "lucide-react";
import {
  desk,
  useDesk,
  apps,
  ids,
  active,
  App,
  Point,
  clamp,
  toggleTheme,
} from "@/lib/desktop";
import { Mark } from "./Icons";
import { Windows } from "./Windows";
import { Dock, Home, Shortcuts, Thumbnail } from "./Launchers";
import Spotlight from "./Spotlight";
import { profile as p } from "@/lib/profile";
import { copy } from "@/lib/desktop";
import { useWheelScroll } from "./useWheelScroll";

function useMedia(query: string) {
  const [matches, change] = useState(false);
  useEffect(() => {
    let q = matchMedia(query);
    const update = () => change(q.matches);
    update();
    q.addEventListener("change", update);
    return () => q.removeEventListener("change", update);
  }, [query]);
  return matches;
}
function Clock({ mobile }: { mobile: boolean }) {
  const [now, time] = useState<Date>();
  useEffect(() => {
    time(new Date());
    const t = setInterval(() => time(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <time>
      {!mobile &&
        now?.toLocaleDateString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
        })}{" "}
      {now?.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
    </time>
  );
}
function Calendar() {
  const now = new Date(),
    [step, set] = useState(0),
    date = new Date(now.getFullYear(), now.getMonth() + step, 1);
  return (
    <div className="calendar">
      <div className="flex justify-between mb-3">
        <button aria-label="Previous month" onClick={() => set(step - 1)}>
          <ChevronLeft size={18} />
        </button>
        <button onClick={() => set(0)}>
          {date.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
        </button>
        <button aria-label="Next month" onClick={() => set(step + 1)}>
          <ChevronRight size={18} />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {"SMTWTFS".split("").map((s, i) => (
          <b key={i}>{s}</b>
        ))}
        {Array.from(
          {
            length: new Date(
              date.getFullYear(),
              date.getMonth() + 1,
              0,
            ).getDate(),
          },
          (_, i) => (
            <span
              key={i}
              style={{ gridColumnStart: i ? undefined : date.getDay() + 1 }}
              className={!step && i + 1 === now.getDate() ? "primary" : ""}
            >
              {i + 1}
            </span>
          ),
        )}
      </div>
    </div>
  );
}
type Menu = Point & { type: string; id?: App };
type Entry = [string, () => void, string?];
export default function Desktop() {
  const { prefs, windows, toast } = useDesk();
  const mobile = useMedia(
    "(max-width:699px), (max-height:490px) and (pointer:coarse)",
  );
  const darkSystem = useMedia("(prefers-color-scheme:dark)"),
    reduced = useMedia("(prefers-reduced-motion:reduce)");
  const dark = prefs.theme === "system" ? darkSystem : prefs.theme === "dark";
  const quietMotion = prefs.reduce || reduced;
  const desktopRef = useWheelScroll(quietMotion);
  const [menu, setMenu] = useState<Menu>(),
    [selected, select] = useState<App>(),
    [boot, setBoot] = useState(true),
    [ready, setReady] = useState(false);
  const current = active(windows);
  const finishStartup = useCallback(() => setBoot(false), []);
  const popup = (type: string) => setMenu({ type, x: 0, y: 0 });
  const dismiss = () => setMenu(undefined);
  useEffect(() => {
    useDesk.persist.rehydrate();
    let skip = false;
    try {
      skip = !!sessionStorage.getItem("ar-hello-seen");
    } catch {}
    const quiet =
      matchMedia("(prefers-reduced-motion:reduce)").matches ||
      useDesk.getState().prefs.reduce;
    if (quiet || skip) {
      setBoot(false);
      desk.open("welcome");
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready && boot) {
      try {
        sessionStorage.setItem("ar-hello-seen", "1");
      } catch {}
      if (quietMotion) finishStartup();
    }
  }, [ready, boot, quietMotion, finishStartup]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (boot) {
        if (ready) setBoot(false);
        return;
      }
      const cmd = e.metaKey || e.ctrlKey;
      if (e.key === "Escape") {
        dismiss();
        select(undefined);
        return;
      }
      if (!cmd) return;
      const key = e.key.toLowerCase();
      if (key === "k") {
        e.preventDefault();
        if (menu?.type === "Search") dismiss();
        else popup("Search");
      } else if (key === "m" && current) {
        e.preventDefault();
        desk.update(current, { hidden: true });
      } else if (key === ",") {
        e.preventDefault();
        desk.open("settings");
      } else if (key === "enter" && current) {
        e.preventDefault();
        desk.maximize(current);
      } else if (key === "/") {
        e.preventDefault();
        popup("Overview");
      } else if (key === "." && current) {
        e.preventDefault();
        desk.close(current);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [menu, boot, current, ready]);
  const open = (id: App, target?: string) => () => desk.open(id, target);
  const wallpaper = () =>
    desk.configure({ wall: prefs.wall === "sunset" ? "himalaya" : "sunset" });
  const overview: Entry = ["Window Overview", () => popup("Overview"), "⌘/"];
  const desktop: Entry = ["Show Desktop", desk.hideAll];
  const arrange: Entry = [
    "Arrange Icons",
    () => desk.configure({ positions: {} }),
  ];
  const appearance: Entry = ["Change Wallpaper", wallpaper];
  const controls: Entry[] = [
    ["Dark Mode", toggleTheme, dark ? "On" : "Off"],
    appearance,
    [
      "Dock Magnification",
      () => desk.configure({ magnify: !prefs.magnify }),
      prefs.magnify ? "On" : "Off",
    ],
    [
      "Reduce Motion",
      () => desk.configure({ reduce: !prefs.reduce }),
      prefs.reduce ? "On" : "Off",
    ],
    ["System Settings", open("settings", "Appearance")],
  ];
  const menus: Record<string, Entry[]> = {
    AR: [
      ["About Akhilesh", open("about")],
      ["System Settings", open("settings"), "⌘,"],
      ["View Resume", open("resume")],
      [
        "Restart Portfolio",
        () => {
          useDesk.setState({ windows: [], empty: false });
          if (quietMotion) desk.open("welcome");
          else setBoot(true);
        },
      ],
      [
        "Return to Welcome",
        () => {
          desk.open("welcome");
          desk.update("welcome", { mode: "normal", frame: undefined });
        },
      ],
    ],
    App: [
      ...(current
        ? ([
            [apps[current], open(current)],
            ["Minimize", () => desk.update(current, { hidden: true }), "⌘M"],
            ["Close", () => desk.close(current), "⌘."],
          ] as Entry[])
        : []),
      ["Welcome", open("welcome")],
      ["Technical Skills", open("settings", "Programming Languages")],
    ],
    File: [
      ["Projects", open("finder", "All Projects")],
      ["View Resume", open("resume")],
      ["New Message", open("mail")],
      ["Open Terminal", open("terminal")],
    ],
    Edit: [
      ["Copy Email", () => copy(p.email)],
      ["Copy Phone Number", () => copy(p.phone)],
      ["Copy Portfolio Link", () => copy(location.href)],
    ],
    View: [
      ["Quick View", open("quick")],
      ["Toggle Appearance", toggleTheme],
      appearance,
      arrange,
      desktop,
    ],
    Window: [
      overview,
      desktop,
      ...(current
        ? [["Maximize / Restore", () => desk.maximize(current), "⌘↵"] as Entry]
        : []),
      ...windows.map(
        (w) => [apps[w.id], open(w.id), w.hidden ? "Minimized" : ""] as Entry,
      ),
    ],
    Help: [
      ["Keyboard Shortcuts", () => popup("Keys")],
      ["Search Portfolio", () => popup("Search"), "⌘K"],
      ["Contact Akhilesh", open("mail")],
    ],
    Desktop: [
      appearance,
      arrange,
      desktop,
      ["Open Terminal", open("terminal")],
      ["Technical Skills", open("settings", "Programming Languages")],
      overview,
    ],
    "Control Center": controls,
    Shortcut: menu?.id
      ? [["Open " + apps[menu.id], open(menu.id)], arrange]
      : [],
  };
  function top(type: string, node: React.ReactNode, label = type) {
    return (
      <button
        aria-label={label}
        aria-expanded={menu?.type === type}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setMenu(
            menu?.type === type
              ? undefined
              : { type, x: r.left, y: r.bottom + 4 },
          );
        }}
      >
        {node}
      </button>
    );
  }
  return (
    <MotionConfig reducedMotion={prefs.reduce ? "always" : "user"}>
      <main
        ref={desktopRef}
        className={
          "desktop " +
          (dark ? "dark " : "") +
          (mobile ? "mobile " : "") +
          (prefs.reduce || reduced ? "reduced" : "")
        }
        style={
          prefs.accent
            ? ({ "--accent": prefs.accent } as React.CSSProperties)
            : undefined
        }
        onPointerDown={(e) => {
          if (!(e.target as Element).closest(".shortcut")) select(undefined);
          if (!(e.target as Element).closest(".popover,.menubar")) dismiss();
        }}
        onContextMenu={(e) => {
          if (
            !(e.target as Element).closest(
              ".window,.popover,input,textarea,a,button",
            )
          ) {
            e.preventDefault();
            setMenu({ type: "Desktop", x: e.clientX, y: e.clientY });
          }
        }}
      >
        <Image
          src={"/" + prefs.wall + ".webp"}
          fill
          unoptimized
          alt=""
          priority
          className="wallpaper"
        />
        <div className="contents" inert={boot}>
          <nav className="menubar" aria-label="Menu bar">
            {top("AR", <Mark />, "AR menu")}
            {!mobile && (
              <>
                {top(
                  "App",
                  <b>{current ? apps[current] : "Desktop"}</b>,
                  current ? apps[current] : "Desktop",
                )}
                {["File", "Edit", "View", "Window", "Help"].map((k) => (
                  <span key={k}>{top(k, k)}</span>
                ))}
              </>
            )}
            <button
              className="quick-menu"
              data-launch="menu-quick"
              onClick={() => {
                dismiss();
                desk.open("quick", undefined, "menu");
              }}
            >
              <PanelsTopLeft />
              Quick View
            </button>
            <span className="grow" />
            <button
              aria-label="Toggle appearance"
              onClick={() => {
                dismiss();
                toggleTheme();
              }}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
            {top("Search", <Search />)}
            {top(
              "Control Center",
              <span className="toggles">
                <ToggleRight />
                <ToggleLeft />
              </span>,
            )}
            {top("Calendar", <Clock mobile={mobile} />)}
          </nav>
          {mobile ? (
            <Home />
          ) : (
            <Shortcuts
              selected={selected}
              select={select}
              context={(id, p) => setMenu({ ...p, type: "Shortcut", id })}
            />
          )}
          <Dock mobile={mobile} reduced={quietMotion} />
          <Windows mobile={mobile} reduced={quietMotion} />
          {menu &&
            (menu.type === "Search" ? (
              <Spotlight close={dismiss} />
            ) : menu.type === "Overview" ? (
              <div className="veil" onClick={dismiss}>
                <div className="overview popover">
                  <h2>Window Overview</h2>
                  {windows.length === 0 && <p>No open windows</p>}
                  <div>
                    {windows.map((w) => (
                      <button key={w.id} onClick={open(w.id)}>
                        <Thumbnail id={w.id} />
                        {apps[w.id]}
                        {w.hidden && <small>Minimized</small>}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div
                className={
                  "popover menu " + (menu.type === "Control Center" ? "cc" : "")
                }
                style={{
                  left: clamp(menu.x, window.innerWidth - 292, 6),
                  top: clamp(menu.y, window.innerHeight - 315, 40),
                }}
              >
                {menu.type === "Calendar" ? (
                  <Calendar />
                ) : menu.type === "Keys" ? (
                  <div className="p-3 leading-7">
                    <b>Use Command or Ctrl</b>
                    <br />K · Spotlight search
                    <br />M · Minimize
                    <br />
                    Enter · Maximize or restore
                    <br />
                    Comma · System Settings
                    <br />
                    Period · Close window
                    <br />/ · Window overview
                    <br />
                    Esc · Dismiss menus
                  </div>
                ) : (
                  <>
                    {menu.type === "Control Center" && (
                      <b className="block p-3">Control Center</b>
                    )}
                    {menus[menu.type]?.map(([name, action, hint], i) => (
                      <button
                        key={i}
                        onClick={() => {
                          dismiss();
                          action();
                        }}
                      >
                        {name}
                        <span>
                          {hint === "On" ? <Check size={16} /> : hint}
                        </span>
                      </button>
                    ))}
                  </>
                )}
              </div>
            ))}
          {toast && (
            <div role="status" className="toast popover">
              {toast}
            </div>
          )}
        </div>
        {!ready && (
          <div className="boot-cover" aria-hidden>
            <Mark />
          </div>
        )}
        <AnimatePresence onExitComplete={() => desk.open("welcome")}>
          {ready && boot && <Startup key="startup" finish={finishStartup} />}
        </AnimatePresence>
      </main>
    </MotionConfig>
  );
}
