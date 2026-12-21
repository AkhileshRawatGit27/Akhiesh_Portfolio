import { useState } from "react";
import {
  Folder,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Maximize,
  House,
  Search,
  Award,
  Trophy,
  Medal,
  Mail,
} from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { SiLeetcode } from "react-icons/si";
import { profile as p, notes, achievements, socials } from "@/lib/profile";
import { projects } from "@/lib/projects";
import { desk, useDesk, clamp } from "@/lib/desktop";
import { Icon } from "./Icons";
import { motion, AnimatePresence } from "framer-motion";
export function Notes({ target = "Experience:0" }: { target?: string }) {
  const [section, change] = useState(target.split(":")[0]),
    [i, pick] = useState(Number(target.split(":")[1]) || 0);
  const entries = notes[section],
    [name, date, ...detail] = entries[i];
  return (
    <div className="split notes">
      <aside>
        <small>On My Mac</small>
        {Object.keys(notes).map((k) => (
          <button
            key={k}
            className={k === section ? "chosen" : ""}
            onClick={() => {
              change(k);
              pick(0);
            }}
          >
            <Folder />
            {k}
          </button>
        ))}
      </aside>
      <div className="titles">
        {entries.map(([n, d], j) => (
          <button
            className={i === j ? "chosen" : ""}
            key={n}
            onClick={() => pick(j)}
          >
            <b>{n}</b>
            <small>{d}</small>
          </button>
        ))}
      </div>
      <div className="paper pane">
        <small>{date}</small>
        <h1>{name}</h1>
        {detail.map((t) => (
          <p key={t}>{t}</p>
        ))}
        {section === "Experience" && (
          <button
            className="btn"
            onClick={() => desk.open("finder", "coding-platform")}
          >
            Coding Contest Platform
          </button>
        )}
      </div>
    </div>
  );
}
export function Photos({ target }: { target?: string }) {
  const [i, pick] = useState(target ? Number(target) : -1),
    [zoom, set] = useState(1);
  const icons = [Trophy, Medal, Award];
  function card(j: number) {
    const G = icons[j];
    const [name, ...text] = achievements[j].split(", ");
    return (
      <div
        className="award"
        style={{ fontSize: (i >= 0 ? zoom * 19 : 15) + "px" }}
      >
        <G />
        <strong>{name}</strong>
        {text.join(", ")}
      </div>
    );
  }
  function move(d: number) {
    pick((i + d + achievements.length) % achievements.length);
    set(1);
  }
  return (
    <div className="pane h-full">
      <div className="toolbar">
        {i === -1 ? (
          <b>Achievements</b>
        ) : (
          <>
            <button
              onClick={() => {
                pick(-1);
                set(1);
              }}
            >
              Gallery
            </button>
            <button aria-label="Previous" onClick={() => move(-1)}>
              <ChevronLeft />
            </button>
            <button aria-label="Next" onClick={() => move(1)}>
              <ChevronRight />
            </button>
            <button
              aria-label="Zoom out"
              onClick={() => set(clamp(zoom - 0.2, 3, 0.6))}
            >
              <ZoomOut />
            </button>
            <button
              aria-label="Zoom in"
              onClick={() => set(clamp(zoom + 0.2, 3, 0.6))}
            >
              <ZoomIn />
            </button>
            <button
              aria-label="Full screen"
              onClick={() => desk.maximize("photos")}
            >
              <Maximize />
            </button>
          </>
        )}
      </div>
      <div className="gallery">
        {i < 0
          ? achievements.map((a, j) => (
              <button key={a} onClick={() => pick(j)}>
                {card(j)}
              </button>
            ))
          : card(i)}
      </div>
    </div>
  );
}
export function Safari() {
  const [q, set] = useState("");
  const bookmarks = [
    ...Object.entries(socials),
    ...projects.flatMap((p) => [
      [p.name, p.repo],
      ...(p.demo ? [[p.name + " live", p.demo]] : []),
    ]),
    ["Email", "mailto:" + p.email],
  ];
  const filtered = bookmarks.filter((link) =>
    link.join(" ").toLowerCase().includes(q.trim().toLowerCase()),
  );
  return (
    <div className="safari h-full">
      <div className="toolbar">
        <button aria-label="Start page" onClick={() => set("")}>
          <House />
        </button>
        <label className="grow">
          <Search size={15} />
          <input
            aria-label="Search favorites"
            placeholder="Search favorites"
            value={q}
            onChange={(e) => set(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && filtered.length)
                window.open(filtered[0][1], "_blank", "noopener,noreferrer");
            }}
          />
        </label>
      </div>
      <div className="paper">
        <h1>Favorites</h1>
        <div className="favorites">
          {filtered.map(([name, url]) => {
            const G =
              (
                {
                  GitHub: FaGithub,
                  LinkedIn: FaLinkedin,
                  LeetCode: SiLeetcode,
                  Email: Mail,
                } as Record<string, typeof FaGithub>
              )[name] || FaGithub;
            return (
              <a
                key={url}
                title={url}
                href={url}
                target="_blank"
                rel="noreferrer"
              >
                <G />
                {name}
                <small>{url.replace(/^https?:\/\//, "")}</small>
              </a>
            );
          })}
          {!filtered.length && <p>No matching bookmarks</p>}
        </div>
      </div>
    </div>
  );
}
export function Trash() {
  const empty = useDesk((s) => s.empty);
  return (
    <div className="paper text-center">
      <div className="w-16 mx-auto">
        <Icon id="trash" empty={empty} />
      </div>
      <h1>{empty ? "Trash is empty" : "Trash"}</h1>
      <AnimatePresence>
        {!empty && (
          <motion.div exit={{ opacity: 0, scale: 0.55, y: 30 }}>
            <p>old-portfolio.zip · untitled.txt</p>
            <small>Simulated files</small>
            <br />
            <button
              className="btn mt-5"
              onClick={() => {
                useDesk.setState({ empty: true });
                desk.notify("Trash emptied");
              }}
            >
              Empty Trash
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
