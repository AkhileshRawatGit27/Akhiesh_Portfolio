import { useEffect, useRef, useState } from "react";
import { desk, active, useDesk, toggleTheme } from "@/lib/desktop";
import {
  profile as p,
  achievements,
  notes,
  socials,
  skills,
} from "@/lib/profile";
import { projects } from "@/lib/projects";
const commands: Record<string, string> = {
  help: "List available commands",
  whoami: "Display introduction",
  about: "Professional background",
  skills: "Technical skills",
  projects: "List all projects",
  experience: "Work experience",
  education: "Education",
  achievements: "Achievements",
  resume: "Open Preview",
  github: "Open GitHub",
  linkedin: "Open LinkedIn",
  contact: "Contact information",
  email: "Open Mail",
  clear: "Clear terminal",
  date: "Current date and time",
  theme: "Toggle appearance",
  neofetch: "Developer profile",
  exit: "Close terminal",
  ls: "List files",
  "cd projects": "Enter project directory",
  "cd ..": "Return home",
  "cat about.txt": "Read introduction",
  "open resume.pdf": "View resume",
  ...Object.fromEntries(projects.map((p) => ["open " + p.slug, p.name])),
};
const greeting =
  "Welcome to Akhilesh's workspace.\nType 'help' to explore available commands.";
const text: Record<string, string> = {
  whoami: p.name + " · " + p.role + "\n" + p.intro,
  about: p.about + "\n" + p.background,
  "cat about.txt": p.about,
  skills: Object.entries(skills)
    .map(([k, v]) => k + "  " + v.join(", "))
    .join("\n"),
  projects: projects
    .map((pr) => pr.name + " · " + pr.status + "\n" + pr.summary)
    .join("\n\n"),
  experience: notes.Experience[0].join("\n"),
  education: notes.Education.map((n) => n.join(" · ")).join("\n"),
  achievements: achievements.join("\n"),
  contact: [p.name, p.email, p.phone, p.location].join("\n"),
  help: Object.entries(commands)
    .map(([k, v]) => k.padEnd(23) + v)
    .join("\n"),
  neofetch: [
    "    /\\    |‾‾)     " + p.name,
    "   /__\\   |_/      " + p.specialty,
    "  /    \\  | \\     " + p.location,
    "",
    "  Java · Spring Boot · MySQL",
  ].join("\n"),
  sudo: "Nice try. This workspace runs on curiosity.",
  coffee: "☕ Java is ready.",
  hello: "Hello, world!",
};
type Line = { prompt: string; output: string };
export default function Terminal() {
  const [entries, set] = useState<Line[]>([{ prompt: "", output: greeting }]),
    [value, type] = useState(""),
    [history, save] = useState<string[]>([]),
    [i, move] = useState(0),
    [dir, cd] = useState("~");
  const input = useRef<HTMLInputElement>(null),
    focused = useDesk((s) => active(s.windows) === "terminal");
  const prompt = "akhilesh@MacBook-Pro " + dir + " % ";
  useEffect(() => {
    if (focused) input.current?.focus();
  }, [focused]);
  useEffect(() => {
    input.current?.scrollIntoView({ block: "nearest" });
  }, [entries]);
  function run() {
    const raw = value.trim(),
      key = raw.toLowerCase();
    type("");
    if (!raw) return;
    save([...history, raw]);
    move(history.length + 1);
    let output = Object.hasOwn(text, key)
      ? text[key]
      : "Command not found. Type 'help'.";
    const pr = projects.find((p) => key === "open " + p.slug);
    if (pr) {
      desk.open("finder", pr.slug);
      output = "Opening " + pr.name;
    }
    switch (key) {
      case "clear":
        set([]);
        return;
      case "exit":
        desk.close("terminal");
        return;
      case "github":
      case "linkedin":
        window.open(
          key === "github" ? socials.GitHub : socials.LinkedIn,
          "_blank",
          "noopener,noreferrer",
        );
        output = "Opening " + key;
        break;
      case "email":
        desk.open("mail");
        output = "Opening Mail";
        break;
      case "resume":
      case "open resume.pdf":
        desk.open("resume");
        output = "Opening Preview";
        break;
      case "theme":
        toggleTheme();
        output = "Appearance changed";
        break;
      case "date":
        output = new Date().toString();
        break;
      case "ls":
        output =
          dir === "~"
            ? "projects/   about.txt   resume.pdf"
            : projects.map((p) => p.slug + "/").join("   ");
        break;
      case "cd projects":
      case "cd ..":
        cd(key === "cd .." ? "~" : "~/projects");
        output = "";
        break;
    }
    set([...entries.slice(-199), { prompt: prompt + raw, output }]);
  }
  return (
    <div
      className="terminal"
      onClick={() => {
        if (!getSelection()?.toString()) input.current?.focus();
      }}
    >
      <div role="log">
        {entries.map((line, i) => (
          <div key={i}>
            <strong>{line.prompt}</strong>
            <pre>{line.output}</pre>
          </div>
        ))}
      </div>
      <label>
        <span>{prompt}</span>
        <input
          ref={input}
          placeholder=" "
          aria-label="Terminal command"
          autoCapitalize="off"
          autoComplete="off"
          spellCheck={false}
          value={value}
          onChange={(e) => type(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") run();
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault();
              const next = Math.max(
                0,
                Math.min(history.length, i + (e.key === "ArrowUp" ? -1 : 1)),
              );
              move(next);
              type(history[next] ?? "");
            }
            if (e.key === "Tab" && value && !e.shiftKey) {
              const found = Object.keys(commands).filter((k) =>
                k.startsWith(value),
              );
              if (found.length) {
                e.preventDefault();
                if (found.length === 1) type(found[0]);
                else
                  set([
                    ...entries,
                    { prompt: prompt + value, output: found.join("  ") },
                  ]);
              }
            }
          }}
        />
      </label>
    </div>
  );
}
