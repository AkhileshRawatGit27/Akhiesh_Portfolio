import { useId } from "react";
import {
  UserRound,
  FolderCode,
  BriefcaseBusiness,
  Award,
  Mail,
  GraduationCap,
} from "lucide-react";
import { App } from "@/lib/desktop";
export function Mark() {
  return (
    <svg viewBox="0 0 54 34" fill="none" aria-hidden>
      <path
        d="M2 32 15 2 28 32M8 23h14M31 32V3h9c15 0 14 17 0 17h-1l12 12"
        stroke="currentColor"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
export function Folder({ id }: { id?: App }) {
  const G =
    id &&
    (
      {
        about: UserRound,
        finder: FolderCode,
        notes: BriefcaseBusiness,
        photos: Award,
        mail: Mail,
        quick: GraduationCap,
      } as const
    )[id as "about"];
  const k = useId();
  return (
    <svg viewBox="0 0 72 64" className="folder" aria-hidden>
      <defs>
        <linearGradient id={k + "a"} x2="0" y2="1">
          <stop stopColor="#86e0ff" />
          <stop offset=".15" stopColor="#65d1ff" />
          <stop offset="1" stopColor="#2198f4" />
        </linearGradient>
      </defs>
      <path
        fill="#299feb"
        stroke="#a8e4ff"
        strokeWidth=".7"
        d="M3 50V12q0-5 5-5h16q3 0 5 2l5 4h29q6 0 6 6v31Z"
      />
      <rect x="5" y="16" width="62" height="33" rx="4" fill="#f2ffff" />
      <rect
        x="2"
        y="18"
        width="68"
        height="41"
        rx="5"
        fill={"url(#" + k + "a)"}
        stroke="#8adaff"
        strokeWidth=".9"
      />
      {G && (
        <G
          x={23}
          y={25}
          width={26}
          height={26}
          strokeWidth={1.85}
          color="#0867b3"
          opacity={0.8}
        />
      )}
    </svg>
  );
}
export function DocumentIcon() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden>
      <path
        fill="white"
        stroke="#ccc"
        d="M11 5q0-4 4-4h25l13 13v45q0 4-4 4H15q-4 0-4-4Z"
      />
      <path fill="#dae2ed" d="M40 1v10q0 4 4 4h9Z" />
      <path stroke="#bdc5ce" strokeWidth="2" d="M18 21h28m-28 6h28m-28 6h19" />
      <rect x="6" y="39" width="39" height="17" rx="3" fill="#ef3a35" />
      <text fill="white" fontSize="12" fontWeight="700" x="13" y="52">
        PDF
      </text>
    </svg>
  );
}
const colors: Record<App, string[]> = {
  finder: ["#42ceff", "#0076f4"],
  about: ["#a67aff", "#5642db"],
  terminal: ["#45464a", "#111214"],
  notes: ["#fff", "#eee"],
  safari: ["#fff", "#eee"],
  resume: ["#ff7671", "#df151f"],
  photos: ["#fff", "#eee"],
  mail: ["#2376f8", "#46ccff"],
  settings: ["#e0e0e4", "#898990"],
  trash: ["#fff", "#aaa"],
  welcome: ["#55cbff", "#1465fb"],
  quick: ["#74baff", "#1349ce"],
};
const rotations = (n: number) =>
  Array.from({ length: n }, (_, i) => (i * 360) / n);
export function Icon({ id, empty = false }: { id: App; empty?: boolean }) {
  const k = useId(),
    [a, b] = colors[id];
  return (
    <svg viewBox="0 0 64 64" aria-hidden className="app-icon">
      <defs>
        <linearGradient id={k} x2="0" y2="1">
          <stop stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
        <clipPath id={k + "c"}>
          <path d="M32 1C6 1 1 4 1 32S6 63 32 63 63 59 63 32 58 1 32 1Z" />
        </clipPath>
      </defs>
      <g clipPath={id === "trash" ? undefined : "url(#" + k + "c)"}>
        {id !== "trash" && (
          <rect width="64" height="64" fill={"url(#" + k + ")"} />
        )}
        {id === "finder" && (
          <>
            <path d="M39 1Q29 15 28 34h9q0 17 5 30h23V0Z" fill="#e7f5ff" />
            <path
              d="M16 17v7m31-7v7M10 41Q31 57 54 41"
              stroke="#112435"
              strokeWidth="2.8"
              strokeLinecap="round"
              fill="none"
            />
          </>
        )}
        {id === "about" && (
          <g fill="white">
            <circle cx="32" cy="23" r="12" />
            <path d="M11 52c1-19 41-19 42 0-7 6-35 6-42 0" />
          </g>
        )}
        {id === "terminal" && (
          <>
            <rect
              x="3"
              y="3"
              width="58"
              height="58"
              rx="14"
              fill="#15161a"
              stroke="#74757a"
              strokeWidth="2"
            />
            <path
              d="m14 17 11 10-11 10m15 1h16"
              stroke="white"
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
            />
          </>
        )}
        {id === "notes" && (
          <>
            <path fill="#ffca24" d="M0 0h64v19H0z" />
            <path stroke="#c6bcae" d="M0 23h64M0 33h64M0 43h64M0 53h64" />
            <path stroke="#fff" strokeDasharray="2 2" d="M0 15h64" />
          </>
        )}
        {id === "safari" && (
          <>
            <circle cx="32" cy="32" r="27" fill="#149cfa" />
            {rotations(40).map((r, i) => (
              <path
                key={r}
                transform={"rotate(" + r + " 32 32)"}
                stroke="white"
                d={"M32 6v" + (i % 2 ? 3 : 5)}
              />
            ))}
            <path d="M10 54 28 28l8 8Z" fill="white" />
            <path d="M54 10 28 28l8 8Z" fill="#ff3127" />
            <path d="M10 54 54 10 36 36Z" opacity=".16" />
          </>
        )}
        {id === "resume" && (
          <>
            <path fill="white" d="M15 8h24l11 11v37H15Z" />
            <path fill="#ffaba9" d="M39 8v12h11Z" />
            <path
              d="M22 25h17M22 31h20M22 37h12"
              stroke="#e74441"
              strokeWidth="2"
            />
            <text x="21" y="50" fill="#db2735" fontWeight="800" fontSize="11">
              PDF
            </text>
          </>
        )}
        {id === "photos" &&
          rotations(8).map((r, i) => (
            <rect
              key={r}
              x="24"
              y="4"
              width="16"
              height="28"
              rx="8"
              transform={"rotate(" + r + " 32 32)"}
              fill={
                [
                  "#ff9c00",
                  "#ff6100",
                  "#fa274a",
                  "#ba4bad",
                  "#5151dc",
                  "#10b8f6",
                  "#45cb49",
                  "#ffdb00",
                ][i]
              }
              opacity=".82"
              stroke="white"
              strokeWidth=".6"
            />
          ))}
        {id === "mail" && (
          <>
            <rect x="8" y="15" width="48" height="35" rx="5" fill="white" />
            <path
              d="m8 48 18-17m30 17L38 31M7 17l22 17q3 2 6 0l22-17"
              stroke="#389bff"
              strokeWidth="2.4"
              fill="none"
            />
          </>
        )}
        {id === "settings" && (
          <>
            <circle cx="32" cy="32" r="26" fill="#35363b" stroke="#f4f4f4" />
            {rotations(30).map((r) => (
              <path
                key={r}
                d="M32 7v10"
                transform={"rotate(" + r + " 32 32)"}
                stroke="#a3a4a8"
                strokeWidth="2.4"
              />
            ))}
            <path
              stroke="#ddd"
              strokeWidth="5"
              d="M32 32v22M32 32 13 21m19 11 19-11"
            />
            <circle
              cx="32"
              cy="32"
              r="15"
              fill="#5b5b62"
              stroke="#bbb"
              strokeWidth="4"
            />
            <circle
              cx="32"
              cy="32"
              r="8"
              fill="#22232a"
              stroke="#ccc"
              strokeWidth="3"
            />
          </>
        )}
        {id === "trash" && (
          <>
            <path fill={"url(#" + k + ")"} d="M7 11h50l-5 46c0 7-40 7-40 0Z" />
            <ellipse
              cx="32"
              cy="11"
              rx="25"
              ry="6"
              fill="#7f8089"
              stroke="white"
              strokeWidth="3"
            />
            {!empty && (
              <path
                fill="#eef2fa"
                stroke="#c5cddd"
                d="m11 11 7-9 11 3 7-5 16 11-15 5Z"
              />
            )}
            {[15, 22, 29, 36, 43, 50].map((x) => (
              <path
                key={x}
                stroke="#888b98"
                opacity=".5"
                strokeWidth="3"
                strokeLinecap="round"
                d={"M" + x + " 22l" + (32 - x) * 0.19 + " 32"}
              />
            ))}
          </>
        )}
        {(id === "welcome" || id === "quick") && (
          <g transform="translate(6 15) scale(.81 .53)" color="white">
            <Mark />
          </g>
        )}
      </g>
    </svg>
  );
}
