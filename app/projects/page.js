import AtlasSectionHero from "@/components/AtlasSectionHero";
import ProjectsSection from "@/components/ProjectsSection";

export const metadata = { title: "Projects", description: "Software, AI and automation projects by Krishna." };

export default function ProjectsPage() {
  return (
    <main id="main-content" tabIndex={-1} className="atlas-container atlas-destination-page">
      <AtlasSectionHero section="Projects" title="Software" accent="projects"
        description="Tools for moderators and streamers, plus a small memory experiment. Try the local examples or read the source." />
      <ProjectsSection />
    </main>
  );
}
