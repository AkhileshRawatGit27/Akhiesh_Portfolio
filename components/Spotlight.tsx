import { useState, useEffect, useRef } from "react";
import { Search, CornerDownLeft } from "lucide-react";
import { apps, App, ids, desk } from "@/lib/desktop";
import { profile as p, notes, skills, achievements } from "@/lib/profile";
import { projects } from "@/lib/projects";
import { Icon } from "./Icons";
type Result = { id: App; label: string; detail: string; target?: string };
const results: Result[] = [
  ...ids.map((id) => ({
    id,
    label: apps[id],
    detail:
      (
        {
          finder: "Projects",
          settings: "Technical skills & appearance",
          mail: "Contact · " + p.email,
          about: p.name,
          photos: "Achievements & certificates",
          notes: "Experience & education",
          resume: "Akhilesh_Rawat_Resume.pdf",
          quick: "Complete portfolio",
        } as Partial<Record<App, string>>
      )[id] || "Application",
  })),
  ...projects.map((pr) => ({
    id: "finder" as App,
    label: pr.name,
    detail: pr.summary + " " + pr.tech.join(", "),
    target: pr.slug,
  })),
  ...Object.entries(skills).flatMap(([category, items]) =>
    items.map((label) => ({
      id: "settings" as App,
      label,
      detail: "Skills · " + category,
      target: category,
    })),
  ),
  ...Object.entries(notes)
    .filter(([name]) => name !== "Achievements")
    .flatMap(([k, v]) =>
      v.map(([label, ...rest], i) => ({
        id: "notes" as App,
        label,
        detail: k + " · " + rest.join(" "),
        target: k + ":" + i,
      })),
    ),
  ...achievements.map((label, i) => ({
    id: "photos" as App,
    label,
    detail: "Achievement",
    target: String(i),
  })),
  {
    id: "mail",
    label: "Contact Me",
    detail: [p.phone, p.email, p.location].join(" · "),
  },
];
export default function Spotlight({ close }: { close: () => void }) {
  const [q, set] = useState(""),
    [i, choose] = useState(0),
    list = useRef<HTMLDivElement>(null);
  const items = results.filter((r) =>
    (r.label + " " + r.detail).toLowerCase().includes(q.trim().toLowerCase()),
  );
  const selected = items[i];
  function launch(item: Result) {
    desk.open(item.id, item.target);
    close();
  }
  useEffect(() => {
    list.current?.children[i]?.scrollIntoView({ block: "nearest" });
  }, [i]);
  return (
    <div className="veil" onClick={close}>
      <section
        className="popover spotlight"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Spotlight"
      >
        <label>
          <Search />
          <input
            autoFocus
            aria-label="Spotlight Search"
            placeholder="Spotlight Search"
            value={q}
            onChange={(e) => {
              set(e.target.value);
              choose(0);
            }}
            onKeyDown={(e) => {
              if (!selected) return;
              if (e.key === "Enter") launch(selected);
              if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                e.preventDefault();
                choose(
                  (i + (e.key === "ArrowUp" ? -1 : 1) + items.length) %
                    items.length,
                );
              }
            }}
          />
        </label>
        <div className="flex">
          <div ref={list} className="results">
            {items.map((r, j) => (
              <button
                className={j === i ? "primary" : ""}
                key={j}
                onClick={() => launch(r)}
                onFocus={() => choose(j)}
              >
                <Icon id={r.id} />
                {r.label}
              </button>
            ))}
            {!selected && <p className="p-4">No matches</p>}
          </div>
          {selected && (
            <button className="preview" onClick={() => launch(selected)}>
              <Icon id={selected.id} />
              <b>{selected.label}</b>
              <p>{selected.detail}</p>
              <CornerDownLeft size={16} />
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
