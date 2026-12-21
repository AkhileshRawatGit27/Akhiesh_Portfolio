import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  MotionValue,
} from "framer-motion";
import {
  App,
  active,
  apps,
  clamp,
  desk,
  dock,
  Point,
  shortcuts,
  useDesk,
  Win,
  ids,
} from "@/lib/desktop";
import { DocumentIcon, Icon, Folder } from "./Icons";

// Start fetching the app's chunk while the pointer is approaching a launch.
const library = () => import("./Library");
const preload: Partial<Record<App, () => Promise<unknown>>> = {
  finder: () => import("./Finder"),
  mail: () => import("./Mail"),
  terminal: () => import("./Terminal"),
  settings: () => import("./Settings"),
  resume: () => import("./Preview"),
  photos: library,
  safari: library,
  notes: library,
  trash: library,
};
function warmApp(id: App) {
  void preload[id]?.().catch(() => {
    // Next's dynamic loader will retry when the application opens.
  });
}
// Keep preview controls out of the tab order and outside the active window tree.
export function Thumbnail({ id }: { id: App }) {
  const holder = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const parent = holder.current;
    const source = document.querySelector<HTMLElement>(
      '.workspace [data-app="' + id + '"]',
    );
    if (!parent || !source) return;
    const preview = source.cloneNode(true) as HTMLElement;
    preview.className = "window";
    preview.removeAttribute("data-app");
    preview.removeAttribute("role");
    preview.removeAttribute("aria-label");
    preview.inert = true;
    preview
      .querySelectorAll("[id]")
      .forEach((node) => node.removeAttribute("id"));
    preview
      .querySelectorAll("button, input, textarea, select, a, form")
      .forEach((node) => {
        const visual = document.createElement("span");
        visual.className = node.className;
        if (!node.matches("input,textarea,select"))
          visual.append(...Array.from(node.childNodes));
        node.replaceWith(visual);
      });
    preview.querySelectorAll("canvas").forEach((node, i) => {
      const original = source.querySelectorAll("canvas")[i];
      node.width = 240;
      node.height = 310;
      node.getContext("2d")?.drawImage(original, 0, 0, 240, 310);
    });
    const { offsetWidth: width, offsetHeight: height } = source;
    const observe = new ResizeObserver(() => {
      const scale = Math.min(
        parent.clientWidth / width,
        parent.clientHeight / height,
      );
      preview.style.cssText =
        "position:absolute;left:50%;top:50%;opacity:1;pointer-events:none;transform:translate(-50%,-50%) scale(" +
        scale +
        ");width:" +
        width +
        "px;height:" +
        height +
        "px";
    });
    parent.appendChild(preview);
    observe.observe(parent);
    return () => {
      observe.disconnect();
      preview.remove();
    };
  }, [id]);
  return <span className="thumbnail" ref={holder} aria-hidden="true" inert />;
}
export function Shortcuts({
  selected,
  select,
  context,
}: {
  selected?: App;
  select: (v?: App) => void;
  context: (v: App, p: Point) => void;
}) {
  const pos = useDesk((s) => s.prefs.positions),
    gesture = useRef<{
      x: number;
      y: number;
      origin: Point;
      moved: boolean;
    } | null>(null);
  const [drag, setDrag] = useState<Point>();
  return (
    <div className="shortcuts">
      {shortcuts.map(([id, label], i) => {
        const point = (selected === id && drag) || pos[id];
        return (
          <button
            data-launch={"desktop-" + id}
            onPointerEnter={() => warmApp(id)}
            className={"shortcut " + (selected === id ? "selected" : "")}
            key={id}
            style={
              point
                ? { left: point.x * 100 + "%", top: point.y * 100 + "%" }
                : { top: "calc(" + i + " * var(--step))", left: "100%" }
            }
            onContextMenu={(e) => {
              e.preventDefault();
              e.stopPropagation();
              select(id);
              context(id, { x: e.clientX, y: e.clientY });
            }}
            onDoubleClick={() => desk.open(id, undefined, "desktop")}
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              const el = e.currentTarget;
              select(id);
              el.setPointerCapture(e.pointerId);
              gesture.current = {
                x: e.clientX,
                y: e.clientY,
                origin: { x: el.offsetLeft, y: el.offsetTop },
                moved: false,
              };
            }}
            onPointerMove={(e) => {
              let g = gesture.current;
              if (!g || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
              const dx = e.clientX - g.x,
                dy = e.clientY - g.y;
              if (Math.hypot(dx, dy) < 5 && !g.moved) return;
              g.moved = true;
              const parent = e.currentTarget.parentElement!;
              setDrag({
                x: clamp((g.origin.x + dx) / parent.clientWidth, 1),
                y: clamp((g.origin.y + dy) / parent.clientHeight, 1),
              });
            }}
            onPointerCancel={() => {
              setDrag(undefined);
              gesture.current = null;
            }}
            onPointerUp={(e) => {
              if (gesture.current?.moved && drag)
                desk.configure({ positions: { ...pos, [id]: drag } });
              else if (e.pointerType === "touch")
                desk.open(id, undefined, "desktop");
              setDrag(undefined);
              gesture.current = null;
            }}
            onKeyDown={(e) => {
              if (["Enter", " "].includes(e.key))
                desk.open(id, undefined, "desktop");
              if (e.key.startsWith("Arrow")) {
                e.preventDefault();
                const j =
                  (i + (/Up|Left/.test(e.key) ? -1 : 1) + shortcuts.length) %
                  shortcuts.length;
                select(shortcuts[j][0]);
                (
                  e.currentTarget.parentElement!.children[j] as HTMLElement
                ).focus();
              }
              if (e.key === "Escape") select();
            }}
          >
            {id === "resume" ? <DocumentIcon /> : <Folder id={id} />}
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
function DockItem({
  id,
  cursor,
  w,
  small,
  reduced,
}: {
  id: App;
  cursor: MotionValue<number>;
  w?: Win;
  small?: boolean;
  reduced: boolean;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  // Use the slot's layout coordinates so magnification never changes its own hit calculation.
  const distance = useTransform(cursor, (x) => {
    const el = ref.current;
    return el ? el.offsetLeft + el.offsetWidth / 2 - x : 500;
  });
  const spring = { stiffness: 460, damping: 32, mass: 0.72 };
  const size = useSpring(
    useTransform(distance, (d) => 1 + 0.36 * Math.exp(-((d / 81) ** 2))),
    spring,
  );
  const shift = useSpring(
    useTransform(distance, (d) => 0.34 * d * Math.exp(-((d / 99) ** 2))),
    spring,
  );
  const empty = useDesk((s) => s.empty),
    [tick, bounce] = useState(0);
  return (
    <motion.button
      ref={ref}
      data-mini={small ? id : undefined}
      data-launch={small ? undefined : "dock-" + id}
      onPointerEnter={() => warmApp(id)}
      onFocus={() => warmApp(id)}
      layout={reduced ? false : "position"}
      transition={{ layout: { duration: 0.26, ease: [0.22, 1, 0.36, 1] } }}
      aria-label={apps[id]}
      className={"dock-item " + (w ? "running " : "") + (small ? "mini" : "")}
      style={reduced || small ? {} : { scale: size, x: shift }}
      onClick={() => {
        desk.open(id, undefined, "dock");
        if (w && !w.hidden && !reduced) {
          document
            .querySelector('[data-app="' + id + '"]')
            ?.animate(
              [
                { scale: "0.973" },
                { scale: "1.005", offset: 0.67 },
                { scale: "1" },
              ],
              { duration: 340, easing: "ease-out" },
            );
        }
        bounce((t) => t + 1);
      }}
    >
      <span className="tooltip">{apps[id]}</span>
      {small && <Thumbnail id={id} />}
      <span key={tick} className={tick ? "bounce" : ""}>
        <Icon id={id} empty={empty} />
      </span>
    </motion.button>
  );
}
export function Dock({
  mobile,
  reduced,
}: {
  mobile: boolean;
  reduced: boolean;
}) {
  const wins = useDesk((s) => s.windows),
    prefs = useDesk((s) => s.prefs);
  const cursor = useMotionValue(-500);
  useEffect(() => {
    if (reduced || mobile || !prefs.magnify) cursor.set(-500);
  }, [cursor, reduced, mobile, prefs.magnify]);
  const minimized = wins.filter((w) => w.hidden);
  return (
    <motion.nav
      layout={!reduced}
      layoutDependency={minimized.length}
      transition={{ layout: { duration: 0.26, ease: [0.22, 1, 0.36, 1] } }}
      aria-label="Dock"
      className="dock"
      style={{ visibility: mobile && active(wins) ? "hidden" : "visible" }}
      onPointerMove={(e) => {
        if (e.pointerType === "mouse" && !mobile && prefs.magnify && !reduced)
          cursor.set(e.clientX - e.currentTarget.offsetLeft);
      }}
      onPointerLeave={() => cursor.set(-500)}
    >
      {(mobile
        ? (["finder", "safari", "mail", "settings"] as App[])
        : dock
      ).map((id) => (
        <DockItem
          key={id}
          id={id}
          cursor={cursor}
          reduced={reduced}
          w={wins.find((w) => w.id === id)}
        />
      ))}
      {!mobile && minimized.length > 0 && (
        <div
          className="minis"
          style={{ "--count": minimized.length } as React.CSSProperties}
        >
          {minimized.map((w) => (
            <DockItem
              key={w.id}
              id={w.id}
              w={w}
              small
              cursor={cursor}
              reduced={reduced}
            />
          ))}
        </div>
      )}
    </motion.nav>
  );
}
export function Home() {
  return (
    <div className="app-grid">
      {ids.map((id) => (
        <button
          key={id}
          data-launch={"home-" + id}
          onClick={() => desk.open(id, undefined, "home")}
        >
          <Icon id={id} />
          {shortcuts.find(([a]) => a === id)?.[1] ?? apps[id]}
        </button>
      ))}
    </div>
  );
}
