import { notFound } from "next/navigation";
import ThumbnailViewer from "@/components/ThumbnailViewer";
import { findArtwork, selectArtworks, getChronologicalThumbnailGroups, getThumbnailArchiveHref, getThumbnailViewerHref } from "@/lib/thumbnails";
import siteMedia from "@/public/site-media.json";

export const dynamic = "force-dynamic";

export default async function ThumbnailViewPage({ searchParams }) {
  const params = await searchParams;
  const exhibition = params?.view === "3d";
  const filename = typeof params?.file === "string" ? params.file : "";
  const requestedCategory = params?.category;
  const groups = getChronologicalThumbnailGroups(siteMedia);
  const allItems = groups.flatMap((group) => group.thumbnails)
    .filter(item => siteMedia.overrides?.[item.filename]?.visible !== false);
  const selectedItem = findArtwork(allItems, filename);
  if (!allItems.length || (filename && !selectedItem)) notFound();

  const categoryItems = selectArtworks(allItems, requestedCategory);
  const matchesCategory = categoryItems.length && (!selectedItem || categoryItems.includes(selectedItem));
  const category = matchesCategory ? requestedCategory : "ALL";
  const items = matchesCategory ? categoryItems : allItems;
  const total = items.length;
  const index = selectedItem ? items.indexOf(selectedItem) : 0;
  const urlAt = (position) => getThumbnailViewerHref(items[position].filename, category, exhibition);

  return <ThumbnailViewer
    initialOverride={siteMedia.overrides?.[items[index].filename]}
    exhibition={exhibition}
    item={items[index]}
    archiveHref={`${getThumbnailArchiveHref(category, exhibition, index)}#gallery`}
    index={index}
    total={total}
    previous={urlAt((index + total - 1) % total)}
    next={urlAt((index + 1) % total)}
    first={urlAt(0)}
    last={urlAt(total - 1)}
  />;
}
