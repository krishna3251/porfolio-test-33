import Link from "next/link";

const services = [
  {
    title: "AI systems",
    text: "Discord bots, livestream chat assistants, and Python automation built to run reliably every day.",
    href: "/bots",
    cta: "See Bot Lab",
    tools: [
      { name: "Python", color: "#3776AB" },
      { name: "Discord", color: "#5865F2" },
    ],
  },
  {
    title: "Web experiences",
    text: "Fast React and Next.js interfaces with disciplined scroll choreography and 3D WebGL scenes.",
    href: "/projects",
    cta: "View projects",
    tools: [
      { name: "Next.js", color: "#FFFFFF" },
      { name: "GSAP", color: "#88CE02" },
      { name: "Three.js", color: "#C6F19D" },
    ],
  },
  {
    title: "Visual direction",
    text: "Gaming thumbnails, character compositions, and high-contrast key art built for instant read.",
    href: "/thumbnails",
    cta: "Browse archive",
    tools: [
      { name: "Photoshop", color: "#31A8FF" },
      { name: "Blender", color: "#EA7600" },
    ],
  },
];

export default function ServicesSection() {
  return (
    <section
      className="cinema-section"
      id="services"
      aria-labelledby="services-title"
    >
      <div className="cinema-wrap">
        <div className="cinema-section-head">
          <div>
            <p className="cinema-eyebrow">03 · What I Build</p>
            <h2 id="services-title" className="cinema-h2">
              Three disciplines, shipped end to end.
            </h2>
          </div>
          <a href="https://krishna-gaming-thumbnails.chalkystar4096.chatgpt.site" className="cinema-btn">
            Request a thumbnail
          </a>
        </div>

        <div className="cinema-services-grid">
          {services.map((item) => (
            <Link key={item.title} href={item.href} className="cinema-service-card">
              <div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
              <div className="cinema-tool-row">
                {item.tools.map((tool) => (
                  <span key={tool.name} className="cinema-tool-chip" translate="no">
                    <span
                      aria-hidden="true"
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        background: tool.color,
                      }}
                    />
                    {tool.name}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
