import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  cleanArtworkTitle, findArtwork, getChronologicalThumbnailGroups,
  getThumbnailArchiveHref, getThumbnailViewerHref, selectArtworks, THUMBNAIL_CATEGORIES,
} from "../lib/thumbnails.js";

const media = JSON.parse(readFileSync(new URL("../public/site-media.json", import.meta.url)));
const items = getChronologicalThumbnailGroups(media).flatMap(group => group.thumbnails);

test("the opening collection contains twelve distinct, accessible works", () => {
  const selected = selectArtworks(items, "PICKS");
  assert.equal(selected.length, 12);
  assert.equal(new Set(selected.map(item => item.filename)).size, 12);
  for (const item of selected) assert.notEqual(media.overrides[item.filename]?.visible, false);
});

test("collections round-trip between the viewer and the archive", () => {
  for (const category of ["PICKS", "ALL", ...THUMBNAIL_CATEGORIES]) {
    const collection = selectArtworks(items, category);
    const archive = new URL(getThumbnailArchiveHref(category), "https://example.org");
    assert.equal(archive.searchParams.get("category") || "PICKS", category);
    for (const item of collection) {
      const viewer = new URL(getThumbnailViewerHref(item.filename, category), archive);
      assert.equal(viewer.searchParams.get("category"), category);
      assert.equal(findArtwork(items, viewer.searchParams.get("file")), item);
      if (THUMBNAIL_CATEGORIES.includes(category)) assert.equal(item.label, category);
    }
  }
});

test("older bookmarks for duplicate uploads still resolve", () => {
  for (const upload of media.thumbnails) assert.ok(findArtwork(items, upload.filename));
  assert.equal(items.filter(item => item.title === "Lavender Lily Garden").length, 1);
});

test("avoid file IDs and keep meaningful titles", () => {
  for (const item of items) assert.equal(cleanArtworkTitle(item.title, ""), item.title);
  for (const title of ["IMG_4321.jpg", "934320242 2093273868013895 6057085003279835940 N",
    "A581f001 1243 40b9 Bc77 283ed9fc1e27", "File 00000000f38481faa281c0c22a6ef981"]) {
    assert.equal(cleanArtworkTitle(title, "Artwork"), "Artwork");
  }
  assert.equal(cleanArtworkTitle("Chapter 12"), "Chapter 12");
});

test("3D links return to the same frame and collection without changing grid URLs", () => {
  for (const category of ["PICKS", "ALL", ...THUMBNAIL_CATEGORIES]) {
    const collection = selectArtworks(items, category);
    for (const [index, item] of collection.entries()) {
      const viewer = new URL(getThumbnailViewerHref(item.filename, category, true), "https://example.org");
      assert.equal(viewer.searchParams.get("view"), "3d");
      const archive = new URL(getThumbnailArchiveHref(viewer.searchParams.get("category"), true, index), viewer);
      assert.equal(archive.searchParams.get("view"), "3d");
      const returned = selectArtworks(items, archive.searchParams.get("category") || "PICKS");
      assert.equal(returned[Number(archive.searchParams.get("frame"))].filename, viewer.searchParams.get("file"));
    }
  }
  assert.equal(getThumbnailArchiveHref("PICKS"), "/thumbnails");
  assert.equal(getThumbnailArchiveHref("ALL", false, 2), "/thumbnails?category=ALL");
});
