import Link from "next/link";

const areas = [
  ["/bots", "Discord & YouTube bots", "Try the example commands for Rukiya, Lxeus, Damu, and R34."],
  ["/projects", "Software projects", "Read how the tools work and browse their source code."],
  ["/thumbnails", "Gaming thumbnails", "Browse the artwork by game, from Genshin Impact to Valorant."],
];

export default function ServicesSection() {
  return (
    <section className="portfolio-index cinema-wrap" id="services" aria-labelledby="index-heading">
      <div>
        <h2 id="index-heading" className="cinema-h2">What I make</h2>
        <a className="portfolio-order" href="https://krishna-gaming-thumbnails.chalkystar4096.chatgpt.site">Request a thumbnail</a>
      </div>
      <div className="portfolio-index-list">
        {areas.map(([href, title, summary]) => (
          <Link key={href} href={href} id={href === "/bots" ? "bots" : undefined}>
            <h3>{title}</h3><p>{summary}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
