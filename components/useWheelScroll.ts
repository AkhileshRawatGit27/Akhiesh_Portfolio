import { useEffect, useRef } from "react";

// Ease discrete wheel steps. Leave pixel-precise gestures, zoom and form controls native.
export function useWheelScroll(reduced: boolean) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root || reduced) return;
    let element: HTMLElement | null = null;
    let frame = 0,
      goal = 0,
      start = 0,
      time = 0,
      last = 0;

    function stop() {
      cancelAnimationFrame(frame);
      element = null;
    }

    function advance(now: number) {
      if (
        !element?.isConnected ||
        element.closest("[inert]") ||
        Math.abs(element.scrollTop - last) > 1
      ) {
        stop();
        return;
      }
      const t = Math.min(1, Math.max(0, now - time) / 210);
      element.scrollTo({
        top: start + (goal - start) * (1 - (1 - t) ** 3),
        behavior: "instant",
      });
      last = element.scrollTop;
      if (t < 1) frame = requestAnimationFrame(advance);
      else element = null;
    }

    function wheel(e: WheelEvent) {
      const target = e.target;
      const lines = e.deltaMode === WheelEvent.DOM_DELTA_LINE;
      const delta = e.deltaY * (lines ? 18 : 1);
      if (
        !(target instanceof Element) ||
        !e.cancelable ||
        e.defaultPrevented ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.deltaX ||
        !delta ||
        target.closest("textarea,select,input,[contenteditable=true]") ||
        (!lines &&
          (e.deltaMode !== 0 ||
            Math.abs(delta) < 80 ||
            !Number.isInteger(delta)))
      ) {
        stop();
        return;
      }
      const box = target.closest<HTMLElement>(
        ".pane, .document, .content, .terminal, .compose, .results, .menu, .titles, .split aside, .app-grid",
      );
      if (!box || box.scrollHeight <= box.clientHeight) {
        stop();
        return;
      }
      start = box.scrollTop;
      const continuing =
        box === element &&
        Math.abs(start - last) <= 1 &&
        (goal - start) * delta > 0;
      goal = Math.max(
        0,
        Math.min(
          box.scrollHeight - box.clientHeight,
          (continuing ? goal : start) + delta,
        ),
      );
      stop();
      if (goal === start) return;
      e.preventDefault();
      element = box;
      last = start;
      time = performance.now();
      frame = requestAnimationFrame(advance);
    }

    root.addEventListener("wheel", wheel, { passive: false });
    root.addEventListener("pointerdown", stop, true);
    root.addEventListener("keydown", stop, true);
    return () => {
      stop();
      root.removeEventListener("wheel", wheel);
      root.removeEventListener("pointerdown", stop, true);
      root.removeEventListener("keydown", stop, true);
    };
  }, [reduced]);
  return ref;
}
