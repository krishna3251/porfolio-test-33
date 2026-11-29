"use client";

import AnimeTiltCard from "@/components/AnimeTiltCard";

const groups = [
  ["Software", "Python", "JavaScript", "Java", "C++", "SQL"],
  ["AI & automation", "LLM apps", "OpenRouter", "REST APIs", "Discord API"],
  ["Web & 3D", "Next.js", "React", "Three.js", "Tailwind", "Framer Motion"],
  ["Visual design", "Photoshop", "Thumbnail design", "Composition", "Art direction"],
];

const marqueeItems = [
  "GENSHIN KEY ART",
  "THREE.JS 3D",
  "NEXT.JS",
  "DISCORD AI BOTS",
  "WUTHERING WAVES",
  "PYTHON SYSTEMS",
  "VISUAL DIRECTION",
  "CINEMATIC COMPOSITING",
];

export default function SkillsMarquee() {
  return (
    <section className="atlas-content-section atlas-container" id="skills" aria-labelledby="skills-title">
      <div className="atlas-heading-row">
        <div>
          <span className="anime-section-kicker"><i className="anime-diamond-star" aria-hidden="true" /> Stack &amp; craft</span>
          <h2 id="skills-title">Tools I <em>work with.</em></h2>
        </div>
      </div>
      <div className="atlas-skills-grid">
        {groups.map(([title, ...items]) => (
          <AnimeTiltCard key={title} maxTilt={5}>
            <div className="atlas-skill-group h-full" data-atlas-reveal>
              <h3>{title}</h3>
              <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          </AnimeTiltCard>
        ))}
      </div>
      <div className="anime-marquee-strip" aria-hidden="true">
        <div className="anime-marquee-track">
          {[...marqueeItems, ...marqueeItems].map((item, idx) => (
            <span key={`${item}-${idx}`}>
              <i />
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
