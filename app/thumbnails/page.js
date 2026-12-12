import AtlasSectionHero from "@/components/AtlasSectionHero";
import WorkArchive from "@/components/WorkArchive";
import siteMedia from "@/public/site-media.json";
import { getChronologicalThumbnailGroups } from "@/lib/thumbnails";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Thumbnails",
  description: "Gaming thumbnail and visual design archive by Krishna.",
};

export default function ThumbnailsPage() {
  const groups = getChronologicalThumbnailGroups(siteMedia);
  const total = groups.reduce((count, group) => count + group.thumbnails.length, 0);
  return (
    <main id="main-content" tabIndex={-1} className="atlas-container atlas-destination-page gallery-page">
      <AtlasSectionHero section="Thumbnails" title="Gaming" accent="thumbnails"
        description={`My picks for gaming channels. Browse all ${total} designs or filter by game.`}>
        <span className="exhibition-hint">Drag to turn or use the arrow keys</span>
      </AtlasSectionHero>
      <WorkArchive groups={groups} initialOverrides={siteMedia.overrides} />
    </main>
  );
}
