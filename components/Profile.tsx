"use client";
import Image from "next/image";
import {
  Mail,
  MapPin,
  FileText,
  FolderOpen,
  Monitor,
  ArrowUpRight,
} from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { SiLeetcode } from "react-icons/si";
import {
  profile as p,
  socials,
  achievements,
  skills,
  notes,
} from "@/lib/profile";
import { projects } from "@/lib/projects";
import { desk } from "@/lib/desktop";

export function Avatar() {
  return (
    <Image
      className="portrait"
      src={p.photo}
      width={190}
      height={190}
      sizes="190px"
      quality={90}
      priority
      alt={p.name}
    />
  );
}
export function Socials() {
  return (
    <div className="socials">
      {Object.entries(socials).map(([name, url], i) => {
        const Icon = [FaGithub, FaLinkedin, SiLeetcode][i];
        return (
          <a
            key={name}
            href={url}
            target="_blank"
            rel="noreferrer"
            title={name}
            aria-label={name}
          >
            <Icon size={21} />
          </a>
        );
      })}
    </div>
  );
}
export function Actions() {
  return (
    <div className="actions">
      <button
        className="btn primary"
        data-launch="welcome-finder"
        onClick={() => desk.open("finder", "All Projects", "welcome")}
      >
        <FolderOpen />
        Explore Projects
      </button>
      <button
        className="btn"
        data-launch="welcome-resume"
        onClick={() => desk.open("resume", undefined, "welcome")}
      >
        <FileText />
        View Resume
      </button>
      <button
        className="btn"
        data-launch="welcome-mail"
        onClick={() => desk.open("mail", undefined, "welcome")}
      >
        <Mail />
        Contact Me
      </button>
    </div>
  );
}
export function Welcome() {
  return (
    <section className="welcome">
      <div className="intro">
        <div className="identity">
          <Avatar />
          <Socials />
        </div>
        <div className="bio">
          <div className="hello">Hello, I’m</div>
          <h1>{p.name}</h1>
          <h2>
            {p.role} <span>|</span> {p.specialty}
          </h2>
          <p>{p.intro}</p>
          <div className="facts">
            <div>
              <MapPin size={16} />
              {p.location}
            </div>
            <div>
              <i />
              {p.available}
            </div>
          </div>
        </div>
      </div>
      <Actions />
    </section>
  );
}
export function About() {
  return (
    <article className="paper about">
      <Avatar />
      <h1>{p.name}</h1>
      <strong>{p.role} · Java Backend Development</strong>
      <div className="facts">
        <div>{p.location}</div>
        <div>
          <i />
          {p.available}
        </div>
      </div>
      <p>{p.about}</p>
      <p>{p.background}</p>
      <p>{notes.Education[0].filter((_, i) => i !== 1).join(" · ")}</p>
      <Socials />
      <button className="btn primary" onClick={() => desk.open("resume")}>
        <FileText />
        View Resume
      </button>
    </article>
  );
}
export function Quick({ standalone = false }: { standalone?: boolean }) {
  return (
    <article className="paper quick">
      {standalone ? (
        <a className="btn" href="/">
          <Monitor />
          Desktop Mode
        </a>
      ) : (
        <button
          className="btn sticky top-0 float-right"
          onClick={() => desk.close("quick")}
        >
          <Monitor />
          Desktop Mode
        </button>
      )}
      <Avatar />
      <h1>{p.name}</h1>
      <strong>
        {p.role} · {p.specialty}
      </strong>
      <p>{p.location}</p>
      <p>
        {p.intro} {p.available}
      </p>
      <div className="flex flex-wrap gap-3 my-4">
        <a
          className="btn primary"
          href={p.pdf}
          target="_blank"
          rel="noreferrer"
        >
          <FileText />
          View Resume
        </a>
        <a className="btn" href={"mailto:" + p.email}>
          <Mail />
          Contact Me
        </a>
      </div>
      <h2>Technical skills</h2>
      {Object.entries(skills).map(([label, items]) => (
        <p key={label}>
          <b>{label}</b>
          <br />
          {items.join(" · ")}
        </p>
      ))}
      <h2>Featured projects</h2>
      {projects.map((pr) => (
        <section key={pr.slug}>
          <h3>
            <a href={pr.repo} target="_blank" rel="noreferrer">
              {pr.name} <ArrowUpRight className="inline" size={16} />
            </a>
          </h3>
          <small>
            {pr.period} · {pr.status}
          </small>
          <p>{pr.summary}</p>
          <div className="chips">
            {pr.tech.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
        </section>
      ))}
      {["Experience", "Education"].map((k) => (
        <section key={k}>
          <h2>{k}</h2>
          {notes[k].map(([name, date, ...lines]) => (
            <div key={name}>
              <h3>{name}</h3>
              <small>{date}</small>
              <p>{lines.join(" · ")}</p>
            </div>
          ))}
        </section>
      ))}
      <h2>Achievements</h2>
      {achievements.map((a) => (
        <p key={a}>{a}</p>
      ))}
      <h2>Contact</h2>
      <a href={"mailto:" + p.email}>{p.email}</a>
      <p>
        <a href={"tel:" + p.phone.replaceAll(" ", "")}>{p.phone}</a>
      </p>
      <p>{p.location}</p>
      <Socials />
    </article>
  );
}
