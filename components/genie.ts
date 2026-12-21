import { clamp, type Point } from "@/lib/desktop";

export type Target = Point & { scale: number; horizontal?: boolean };

function smooth(t: number) {
  const p = clamp(t, 1);
  return p * p * (3 - 2 * p);
}

// Project the live window onto a trapezoid. The two ends of the window
// travel independently, with the edge closest to the icon leaving first.
export function genie(
  { width, height }: DOMRect,
  { x, y, scale, horizontal }: Target,
) {
  const length = horizontal ? width : height;
  const breadth = horizontal ? height : width;
  const along = horizontal ? x : y;
  const across = horizontal ? y : x;
  const edge = (side: number, progress: number) => ({
    position:
      along * progress + side * (length / 2) * (1 - (1 - scale) * progress),
    center: across * progress,
    size: 1 - (1 - scale) * progress,
  });

  // The browser interpolates between samples. Keep the paths compact so
  // starting an animation leaves time for the app's first render.
  const steps = 20;
  const segments = 16;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const p = i / steps;
    const lead = smooth(p / 0.64);
    const trail = smooth((p - 0.24) / 0.76);
    const start = edge(-1, along < 0 ? lead : trail);
    const end = edge(1, along < 0 ? trail : lead);

    // Leave room for the curved sides inside the projection, and limit
    // foreshortening at the narrow end so the content stays recognizable.
    const bend =
      (lead - trail) * ((1 - scale) / 2 + Math.abs(across) / breadth);
    const a = start.size + (along < 0 ? 0.44 : 0.25) * bend;
    const b = end.size + (along < 0 ? 0.25 : 0.44) * bend;
    const sum = a + b;
    const stretch =
      (2 * (a * end.position - b * start.position)) / (length * sum);
    const shear = (2 * (a * end.center - b * start.center)) / (length * sum);
    const perspective = (2 * (a - b)) / (length * sum);
    const zoom = (2 * a * b) / sum;
    const shift = (b * start.position + a * end.position) / sum;
    const drift = (b * start.center + a * end.center) / sum;
    // CSS matrix3d stores columns in order. Swap the two axes for side pulls.
    // prettier-ignore
    const matrix = horizontal
      ? [
          stretch, shear, 0, perspective,
          0, zoom, 0, 0,
          0, 0, 1, 0,
          shift, drift, 0, 1,
        ]
      : [
          zoom, 0, 0, 0,
          shear, stretch, 0, perspective,
          0, 0, 1, 0,
          drift, shift, 0, 1,
        ];

    // Trace an S-curve in screen space and undo the projection for CSS,
    // which clips in local coordinates before applying the transform.
    const left = [],
      right = [];
    const shadow = 100 * (1 - smooth(p / 0.22));
    for (let j = 0; j <= segments; j++) {
      const t = j / segments;
      const curve = smooth(t);
      const widthAtT = a + (b - a) * t;
      const center = (end.center - start.center) * (curve - t);
      const radius =
        (breadth / 2) * (start.size + (end.size - start.size) * curve);
      const axial = (
        (length * b * t) / widthAtT +
        (2 * t - 1) * shadow
      ).toFixed(1);
      const point = (u: number) => {
        const cross = (breadth / 2 + u / widthAtT).toFixed(1);
        return horizontal ? `${axial}px ${cross}px` : `${cross}px ${axial}px`;
      };
      left.push(point(center - radius - shadow));
      right.push(point(center + radius + shadow));
    }
    return {
      transform: `matrix3d(${matrix.join(",")})`,
      clipPath: `polygon(${left.concat(right.reverse()).join(",")})`,
      opacity: 1 - smooth((p - 0.8) / 0.2),
    };
  });
}
