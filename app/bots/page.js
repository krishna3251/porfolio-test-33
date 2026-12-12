"use client";

import { useSyncExternalStore } from "react";
import AtlasSectionHero from "@/components/AtlasSectionHero";
import r34Image from "@/lib/r34-image";
import useSiteMedia from "@/hooks/useSiteMedia";
import ProjectDemo from "@/components/ProjectDemo";
import { projects } from "@/lib/projects";

const botIds = ["lxeus", "rukiya", "damu", "r34"];

function subscribeToBot(change) {
  window.addEventListener("hashchange", change);
  window.addEventListener("popstate", change);
  return () => {
    window.removeEventListener("hashchange", change);
    window.removeEventListener("popstate", change);
  };
}

function readBot() {
  const hash = window.location.hash.slice(1).toLowerCase();
  if (hash === "rukia") return "rukiya";
  return botIds.includes(hash) ? hash : serverBot();
}

function serverBot() {
  return botIds[0];
}

function selectBot(id) {
  if (window.location.hash === `#${id}`) return;
  window.history.replaceState(null, "", `#${id}`);
  window.dispatchEvent(new Event("hashchange"));
}

export default function Bots() {
  const { media } = useSiteMedia();
  const id = useSyncExternalStore(subscribeToBot, readBot, serverBot);
  const project = projects[id];
  return (
    <main id="main-content" tabIndex={-1} className="atlas-container atlas-destination-page">
      <AtlasSectionHero section="Bot Lab" title="Bot" accent="Lab"
        description="Try a moderation decision, switch games midstream or preview a server setup. These examples run locally without connecting to Discord, YouTube or an AI model." />
      <div role="group" aria-label="Choose a bot" className="bot-picker">
        {botIds.map(key => (
          <button type="button" key={key} aria-pressed={key === id} onClick={() => selectBot(key)}>
            {projects[key].name}
          </button>
        ))}
      </div>
      <article className="project-row lab-row">
        <div className="project-story">
          <p className="project-kicker">{project.platform} / {project.role}</p>
          <h2>{project.name}</h2>
          <p>{project.description}</p>
          <div className="project-links"><a href={project.url} target="_blank" rel="noreferrer">View source<span className="link-arrow" aria-hidden="true" /></a></div>
        </div>
        <ProjectDemo key={id} id={id} settings={media.slots?.[project.slot]} fallback={id === "r34" ? r34Image : undefined} />
      </article>
    </main>
  );
}
