"use client";
import { Rnd } from "react-rnd";
import dynamic from "next/dynamic";
import { AnimatePresence, usePresence } from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  X,
  Minus,
  Maximize2,
  PanelsTopLeft,
  ChevronLeft,
  House,
  Minimize2,
} from "lucide-react";
import {
  desk,
  Win,
  apps,
  bounds,
  Mode,
  active,
  useDesk,
  clamp,
} from "@/lib/desktop";
import { genie, type Target } from "./genie";
import { Welcome, Quick, About } from "./Profile";
const Finder = dynamic(() => import("./Finder"));
const Terminal = dynamic(() => import("./Terminal"), { ssr: false });
const Settings = dynamic(() => import("./Settings"));
const Mail = dynamic(() => import("./Mail"));
const Preview = dynamic(() => import("./Preview"), { ssr: false });
const Notes = dynamic(() => import("./Library").then((m) => m.Notes));
const Photos = dynamic(() => import("./Library").then((m) => m.Photos));
const Safari = dynamic(() => import("./Library").then((m) => m.Safari));
const Trash = dynamic(() => import("./Library").then((m) => m.Trash));
export function Content({ w }: { w: Win }) {
  switch (w.id) {
    case "welcome":
      return <Welcome />;
    case "about":
      return <About />;
    case "quick":
      return <Quick />;
    case "finder":
      return <Finder win={w} />;
    case "settings":
      return <Settings win={w} />;
    case "terminal":
      return <Terminal />;
    case "mail":
      return <Mail />;
    case "resume":
      return <Preview />;
    case "notes":
      return <Notes key={w.revision} target={w.target} />;
    case "photos":
      return <Photos key={w.revision} target={w.target} />;
    case "safari":
      return <Safari />;
    case "trash":
      return <Trash />;
  }
}
function targetFor(frame: DOMRect, icon: DOMRect, horizontal = false): Target {
  return {
    x: icon.left + icon.width / 2 - frame.left - frame.width / 2,
    y: icon.top + icon.height / 2 - frame.top - frame.height / 2,
    scale: clamp(
      Math.min(icon.width / frame.width, icon.height / frame.height),
      0.24,
      0.04,
    ),
    horizontal,
  };
}

// Resolve again on exit because the window, shortcut or dock may have moved.
function launcherTarget(
  { id, launcher }: Win,
  frame: DOMRect,
  mobile: boolean,
) {
  if (!launcher && id === "welcome") return;
  const fallback = mobile ? "home" : "dock";
  for (const source of new Set([launcher ?? fallback, fallback, "menu"])) {
    const button = document.querySelector<HTMLElement>(
      `button[data-launch="${source}-${id}"]`,
    );
    if (!button || button.closest("[inert]")) continue;
    const icon =
      source === "desktop" || source === "home"
        ? button.querySelector("svg")
        : null;
    const rect = (icon ?? button).getBoundingClientRect();
    if (!rect.width || rect.bottom <= 0 || rect.top >= window.innerHeight)
      continue;
    return targetFor(frame, rect, source === "desktop");
  }
}

function useWindowMotion(
  w: Win,
  mobile: boolean,
  front: boolean,
  reduced: boolean,
) {
  const element = useRef<HTMLElement>(null);
  const [present, remove] = usePresence();
  const phase = !present
    ? "closed"
    : w.hidden
      ? "hidden"
      : mobile && !front
        ? "behind"
        : "open";
  const last = useRef<{
    phase: typeof phase;
    mobile: boolean;
    animation?: Animation;
    target?: Target;
  } | null>(null);

  useLayoutEffect(
    () => () => {
      last.current?.animation?.cancel();
      last.current = null;
    },
    [],
  );

  useLayoutEffect(() => {
    const node = element.current!;
    const prev = last.current;
    const opening = phase === "open";
    const running = prev?.animation;
    if (prev?.phase === phase && !reduced && prev.mobile === mobile) return;

    if (
      reduced ||
      (prev && prev.mobile !== mobile) ||
      (!opening && prev?.phase !== "open")
    ) {
      running?.cancel();
      last.current = { phase, mobile };
      node.style.transform = "";
      return;
    }

    // Measure the draggable wrapper, which is unaffected by the window animation.
    const frame = node.parentElement!.getBoundingClientRect();
    const slot =
      phase === "hidden" && !mobile
        ? document.querySelector<HTMLElement>(`[data-mini="${w.id}"]`)
        : null;
    const target = slot
      ? targetFor(frame, slot.getBoundingClientRect())
      : opening && prev?.phase === "hidden" && !mobile
        ? prev.target
        : launcherTarget(w, frame, mobile);
    const behind = phase === "behind" || (opening && prev?.phase === "behind");
    const { x, y, scale } = behind
      ? { x: -frame.width * 0.12, y: 0, scale: 0.97 }
      : (target ?? { x: 0, y: 28, scale: 0.84 });
    const transform = `translate3d(${x}px,${y}px,0) scale(${scale})`;
    node.style.transform = opening ? "" : transform;

    // Reversing in place avoids a jump when the user reopens a closing app.
    let animation: Animation;
    if (running?.playState === "running" && (opening || phase === "closed")) {
      animation = running;
      animation.reverse();
    } else {
      running?.cancel();
      const warped = target && !behind;
      const frames = warped
        ? genie(frame, target)
        : [
            { transform: "none", opacity: 1 },
            { transform, opacity: 0 },
          ];
      animation = node.animate(opening ? frames.reverse() : frames, {
        duration: warped ? (opening ? 410 : 350) : 320,
        easing: warped ? "linear" : "ease-out",
        fill: "both",
      });
    }
    last.current = { phase, mobile, animation, target };
    animation.onfinish = () => {
      if (last.current?.animation !== animation) return;
      last.current.animation = undefined;
      animation.cancel();
      remove?.();
    };
  }, [phase, mobile, reduced, w, remove]);

  // AnimatePresence registers exits in its layout effect. For an instant
  // close, wait until that registration has completed before removing.
  useEffect(() => {
    if (!last.current?.animation) remove?.();
  }, [remove, reduced]);

  return { element, inactive: phase !== "open" };
}

function Frame({
  w,
  W,
  H,
  z,
  front,
  mobile,
  reduced,
  snap,
}: {
  w: Win;
  W: number;
  H: number;
  z: number;
  front: boolean;
  mobile: boolean;
  reduced: boolean;
  snap: (s?: Mode) => void;
}) {
  const { id, mode } = w,
    frame = bounds(w, W, H);
  const [drag, setDrag] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const { element, inactive } = useWindowMotion(w, mobile, front, reduced);
  const immersive =
    mobile && mode === "max" && (id === "resume" || id === "photos");
  useEffect(() => {
    if (front && !root.current?.contains(document.activeElement))
      root.current?.focus({ preventScroll: true });
  }, [front]);
  function destination(x: number, y: number): Mode | undefined {
    return y <= 7
      ? "max"
      : W >= 900
        ? x <= 6
          ? "left"
          : x + frame.width >= W - 6
            ? "right"
            : undefined
        : undefined;
  }
  const show = () => {
    if (!inactive) desk.open(id);
  };
  const close = () => desk.close(id);
  const maximize = () => desk.maximize(id);
  const minimize = () => desk.update(id, { hidden: true });
  const controls: [string, () => void, typeof X][] = [
    ["Close", close, X],
    ["Minimize", minimize, Minus],
    [
      mode === "max" ? "Restore" : "Maximize",
      maximize,
      mode === "max" ? Minimize2 : Maximize2,
    ],
  ];
  const body = (
    <section
      ref={element}
      data-app={id}
      role="dialog"
      aria-label={apps[id]}
      inert={inactive}
      aria-hidden={inactive}
      className={
        "window " +
        id +
        "-win" +
        (front ? " front" : "") +
        (immersive ? " immersive" : "")
      }
      style={{
        pointerEvents: inactive ? "none" : "auto",
        opacity: inactive ? 0 : 1,
      }}
      onPointerDownCapture={show}
      onFocusCapture={show}
    >
      {!immersive && (
        <header
          className="bar"
          onDoubleClick={(e) => {
            if (!mobile && !(e.target as Element).closest("button")) maximize();
          }}
        >
          {mobile ? (
            <button aria-label="Close" onClick={close}>
              <ChevronLeft size={22} />
              Back
            </button>
          ) : (
            <div className="lights">
              {controls.map(([label, act, G]) => (
                <button
                  key={label}
                  title={label}
                  aria-label={label}
                  onClick={act}
                >
                  <G />
                </button>
              ))}
            </div>
          )}
          <strong>{id === "resume" ? "Resume.pdf" : apps[id]}</strong>
          {id === "welcome" ? (
            <button
              className="quick-link"
              data-launch="welcome-quick"
              onClick={() => desk.open("quick", undefined, "welcome")}
            >
              <PanelsTopLeft size={15} />
              Quick View
            </button>
          ) : mobile ? (
            <button onClick={desk.hideAll} aria-label="Home">
              <House size={20} />
            </button>
          ) : (
            <span />
          )}
        </header>
      )}
      <div className="content" ref={root} tabIndex={-1}>
        <Content w={w} />
      </div>
      {mobile && (
        <button
          aria-label="Show home screen"
          className="home"
          onClick={desk.hideAll}
        />
      )}
    </section>
  );
  if (mobile)
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: z,
          pointerEvents: "none",
        }}
      >
        {body}
      </div>
    );
  const resizable = !inactive && mode === "normal";
  return (
    <Rnd
      style={{
        zIndex: z,
        pointerEvents: inactive ? "none" : "auto",
        transition:
          drag || reduced
            ? "none"
            : "width .28s var(--ease-out),height .28s var(--ease-out),transform .28s var(--ease-out)",
      }}
      position={frame}
      size={frame}
      bounds="parent"
      dragHandleClassName="bar"
      cancel="button,input,a"
      disableDragging={inactive || mode === "max"}
      enableResizing={resizable}
      minWidth={Math.min(W, 356)}
      minHeight={Math.min(H, 225)}
      maxWidth={W}
      maxHeight={H}
      onDragStart={() => {
        show();
        setDrag(true);
      }}
      onDrag={(_, d) => snap(destination(d.x, d.y))}
      onDragStop={(_, d) => {
        setDrag(false);
        snap();
        const next = destination(d.x, d.y);
        desk.update(
          id,
          next
            ? { mode: next }
            : {
                mode: "normal",
                frame: {
                  ...frame,
                  x: clamp(d.x, W - frame.width),
                  y: clamp(d.y, H - frame.height),
                },
              },
        );
      }}
      onResizeStart={() => {
        show();
        setDrag(true);
      }}
      onResizeStop={(_, __, node, ___, pos) => {
        setDrag(false);
        desk.update(id, {
          frame: { ...pos, width: node.offsetWidth, height: node.offsetHeight },
        });
      }}
    >
      {body}
    </Rnd>
  );
}
export function Windows({
  mobile,
  reduced,
}: {
  mobile: boolean;
  reduced: boolean;
}) {
  const wins = useDesk((s) => s.windows),
    ref = useRef<HTMLDivElement>(null);
  const [[W, H], resize] = useState([0, 0]),
    [snap, setSnap] = useState<Mode>();
  const swipe = useRef<number | undefined>(undefined);
  useEffect(() => {
    const el = ref.current!;
    const ob = new ResizeObserver(() =>
      resize([el.clientWidth, el.clientHeight]),
    );
    ob.observe(el);
    return () => ob.disconnect();
  }, []);
  return (
    <div
      className="workspace"
      ref={ref}
      onTouchStart={(e) => {
        const y = e.touches[0].clientY;
        swipe.current = mobile && y > window.innerHeight - 36 ? y : undefined;
      }}
      onTouchEnd={(e) => {
        if (swipe.current && swipe.current - e.changedTouches[0].clientY > 55)
          desk.hideAll();
        swipe.current = undefined;
      }}
    >
      {snap && <div className={"snap " + snap} />}
      <AnimatePresence>
        {W > 0 &&
          wins.map((w, i) => (
            <Frame
              key={w.id}
              w={w}
              W={W}
              H={H}
              z={i + 2}
              mobile={mobile}
              reduced={reduced}
              front={w.id === active(wins)}
              snap={setSnap}
            />
          ))}
      </AnimatePresence>
    </div>
  );
}
