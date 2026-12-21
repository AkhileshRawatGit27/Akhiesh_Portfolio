import { useEffect, useState } from "react";
import Image from "next/image";
import {
  SunMoon,
  Code2,
  Server,
  Database,
  Boxes,
  BookOpen,
  Check,
} from "lucide-react";
import {
  DiJava,
  DiPython,
  DiMysql,
  DiRedis,
  DiGit,
  DiGithubBadge,
  DiDocker,
} from "react-icons/di";
import {
  SiSpring,
  SiSpringboot,
  SiSpringsecurity,
  SiHibernate,
  SiPostman,
  SiIntellijidea,
  SiCplusplus,
  SiC,
} from "react-icons/si";
import { desk, useDesk, Win } from "@/lib/desktop";
import { skills } from "@/lib/profile";
const categories = [...Object.keys(skills), "Appearance"];
const glyphs = [Code2, Server, Database, Boxes, BookOpen, SunMoon];
const tech = [
  [DiJava, SiCplusplus, SiC, DiPython],
  [SiSpringboot, SiSpringsecurity, SiSpring, SiHibernate],
  [DiMysql, DiRedis],
  [DiGit, DiGithubBadge, DiDocker, SiPostman, SiIntellijidea],
];
const colors = [
  ["#db5224", "#308be0", "#4f86c6", "#ebac13"],
  ["#63af41", "#63af41", "#63af41", "#a38b48"],
  ["#2887c1", "#ef3830"],
  ["#ea4d2a", "currentColor", "#199ffa", "#fc6b37", "#b049e1"],
];
export default function Settings({ win }: { win: Win }) {
  const [category, pick] = useState(win.target || categories[0]);
  useEffect(
    () => pick(win.target || categories[0]),
    [win.revision, win.target],
  );
  const i = categories.indexOf(category);
  return (
    <div className="split settings">
      <aside>
        <small>Technical Skills</small>
        {categories.map((v, j) => {
          const Icon = glyphs[j];
          return (
            <button
              key={v}
              className={category === v ? "chosen" : ""}
              onClick={() => pick(v)}
            >
              <Icon />
              {v}
            </button>
          );
        })}
      </aside>
      <div className="pane paper">
        <h1>{category}</h1>
        {category === "Appearance" ? (
          <Appearance />
        ) : (
          <div className="group">
            {skills[category].map((t, j) => {
              const Logo = tech[i]?.[j] ?? Code2;
              return (
                <div key={t}>
                  <Logo size={28} color={colors[i]?.[j] ?? "var(--accent)"} />
                  {t}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
function Appearance() {
  const p = useDesk((s) => s.prefs),
    config = desk.configure;
  return (
    <>
      <div className="group">
        <div className="flex-wrap">
          {(["light", "dark", "system"] as const).map((theme) => (
            <button
              key={theme}
              className={
                "btn capitalize " + (p.theme === theme ? "primary" : "")
              }
              onClick={() => config({ theme })}
            >
              {theme}
            </button>
          ))}
        </div>
        <div className="flex-wrap">
          Accent color{" "}
          {["", "#8045df", "#be286b", "#07795f", "#b0520a"].map((c, i) => (
            <button
              key={i}
              aria-label={["Blue", "Purple", "Pink", "Green", "Orange"][i]}
              className="rounded-full w-7 h-7 text-white grid place-items-center"
              style={{ background: c || "#007aff" }}
              onClick={() => config({ accent: c })}
            >
              {p.accent === c && <Check size={16} />}
            </button>
          ))}
        </div>
        <div>
          <label>
            Dock magnification{" "}
            <input
              type="checkbox"
              checked={p.magnify}
              onChange={() => config({ magnify: !p.magnify })}
            />
          </label>
        </div>
        <div>
          <label>
            Reduce motion{" "}
            <input
              type="checkbox"
              checked={p.reduce}
              onChange={() => config({ reduce: !p.reduce })}
            />
          </label>
        </div>
      </div>
      <h2>Wallpaper</h2>
      <div className="flex gap-3 my-5">
        {(["sunset", "himalaya"] as const).map((wall) => (
          <button
            key={wall}
            onClick={() => config({ wall })}
            className="capitalize"
          >
            <Image
              className="rounded-lg mb-2"
              src={"/" + wall + ".webp"}
              width={175}
              height={108}
              alt=""
            />
            {p.wall === wall ? "✓ " : ""}
            {wall}
          </button>
        ))}
      </div>
      <button className="btn" onClick={desk.reset}>
        Reset desktop layout
      </button>
    </>
  );
}
