import { useState, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  FolderOpen,
  Server,
  Clock,
  CheckCircle,
  Search,
  ArrowUpRight,
} from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { projects, Project } from "@/lib/projects";
import { socials } from "@/lib/profile";
import { Win } from "@/lib/desktop";
import { Folder } from "./Icons";
const views = [
  "All Projects",
  "Backend Development",
  "Active Projects",
  "Completed Projects",
];
const icons = [FolderOpen, Server, Clock, CheckCircle];
export default function Finder({ win }: { win: Win }) {
  const [history, setHistory] = useState(["All Projects"]),
    [index, at] = useState(0),
    [query, search] = useState(""),
    [grid, layout] = useState(true),
    [sort, order] = useState("Recent");
  const page = history[index],
    project = projects.find((p) => p.slug === page);
  function visit(target: string) {
    search("");
    if (page === target) return;
    setHistory([...history.slice(0, index + 1), target]);
    at(index + 1);
  }
  useEffect(() => {
    if (win.target) visit(win.target);
  }, [win.revision]);
  const list = projects.filter(
    (p) =>
      (page === views[1]
        ? p.backend
        : page === views[2]
          ? p.status === "Active"
          : page === views[3]
            ? p.status !== "Active"
            : true) &&
      [p.name, ...p.tech, p.summary]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  if (sort === "Name") list.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "Oldest") list.reverse();
  return (
    <div className="split finder">
      <aside>
        <small>Favorites</small>
        {views.map((v, i) => {
          const I = icons[i];
          return (
            <button
              className={page === v ? "chosen" : ""}
              onClick={() => visit(v)}
              key={v}
            >
              <I />
              {v}
            </button>
          );
        })}
        <a href={socials.GitHub} target="_blank" rel="noreferrer">
          <FaGithub />
          GitHub
        </a>
      </aside>
      <div className="pane">
        <div className="toolbar">
          <button
            disabled={!index}
            aria-label="Back"
            onClick={() => {
              at(index - 1);
              search("");
            }}
          >
            <ChevronLeft />
          </button>
          <button
            disabled={index === history.length - 1}
            aria-label="Forward"
            onClick={() => {
              at(index + 1);
              search("");
            }}
          >
            <ChevronRight />
          </button>
          <b className="grow">{project?.name ?? page}</b>
          {!project && (
            <>
              <button
                aria-label="Grid view"
                className={grid ? "chosen" : ""}
                onClick={() => layout(true)}
              >
                <LayoutGrid />
              </button>
              <button
                aria-label="List view"
                className={!grid ? "chosen" : ""}
                onClick={() => layout(false)}
              >
                <List />
              </button>
              <select
                aria-label="Sort projects"
                value={sort}
                onChange={(e) => order(e.target.value)}
              >
                {["Recent", "Oldest", "Name"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <label>
                <Search size={15} />
                <input
                  aria-label="Search projects"
                  placeholder="Search"
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
              </label>
            </>
          )}
        </div>
        {project ? (
          <Details project={project} />
        ) : (
          <div className={grid ? "folders" : "rows"}>
            {list.map((pr) => (
              <button key={pr.slug} onClick={() => visit(pr.slug)}>
                <Folder />
                <b>{pr.name}</b>
                <small>{pr.status}</small>
              </button>
            ))}
            {!list.length && <p>No matching projects</p>}
          </div>
        )}
      </div>
    </div>
  );
}
function Details({ project: p }: { project: Project }) {
  return (
    <article className="paper">
      <small>
        {p.status} · {p.period}
      </small>
      <h1>{p.name}</h1>
      <p>{p.summary}</p>
      <div className="chips">
        {p.tech.map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
      <a
        className="btn primary mt-4"
        href={p.repo}
        target="_blank"
        rel="noreferrer"
      >
        <FaGithub />
        GitHub repository <ArrowUpRight />
      </a>
      {p.demo && (
        <a className="btn" href={p.demo} target="_blank" rel="noreferrer">
          Live demo
        </a>
      )}
      <h2>Problem</h2>
      <p>{p.problem}</p>
      <h2>Key features</h2>
      <ul>
        {p.features.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
      <h2>Architecture</h2>
      <p>{p.architecture}</p>
      {p.screenshots?.map((src) => (
        <img key={src} src={src} alt={p.name + " interface"} />
      ))}
    </article>
  );
}
