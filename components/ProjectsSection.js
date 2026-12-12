"use client";

import Link from "next/link";
import useSiteMedia from "@/hooks/useSiteMedia";
import { projects } from "@/lib/projects";
import ProjectDemo from "@/components/ProjectDemo";

export default function ProjectsSection({ featured = false, initialSlots }) {
  const { media } = useSiteMedia({ slots: initialSlots });
  const slots = { ...initialSlots, ...media.slots };
  const ids = featured ? ["lxeus", "rukiya"] : ["lxeus", "rukiya", "damu", "ai-chatbot"];
  const Heading = featured ? "h3" : "h2";
  return (
    <section id="work" className={featured ? "project-list cinema-wrap featured" : "project-list"} aria-label="Software projects">
      {featured && <div className="cinema-section-head">
        <h2 className="cinema-h2">Selected projects</h2>
        <Link className="work-index-link" href="/projects">All projects<span className="link-arrow" aria-hidden="true" /></Link>
      </div>}
      <div className="project-rows" id="bots">
        {ids.map((id, index) => {
          const project = projects[id];
          const slot = featured ? ["selectedLxeus", "selectedRukiya"][index] : project.slot;
          return (
            <article key={id} id={id} className="project-row">
              <div className="project-story">
                <p className="project-kicker">{project.platform} / {project.role}</p>
                <Heading>{project.name}</Heading>
                <p>{project.description}</p>
                {!featured && <p>{project.detail}</p>}
                <div className="project-links">
                  {project.url && <Link href={"/bots#" + id}>Open Bot Lab<span className="link-arrow" aria-hidden="true" /></Link>}
                  {project.url && <a href={project.url} target="_blank" rel="noreferrer">GitHub<span className="link-arrow" aria-hidden="true" /></a>}
                </div>
              </div>
              <ProjectDemo id={id} settings={slots[slot]} />
            </article>
          );
        })}
      </div>
      <p className="demo-note">These examples run in your browser with sample data. They don’t contact a bot or change a server.</p>
      {!featured && <a className="work-index-link" href="https://github.com/krishna3251?tab=repositories">All repositories<span className="link-arrow" aria-hidden="true" /></a>}
    </section>
  );
}
