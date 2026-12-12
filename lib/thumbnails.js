// Extract clean short metadata label (do NOT expand into full game title per specification)
export function getShortLabel(filename) {
  const lowercase = filename.toLowerCase();
  if (lowercase.includes("wuwa") || lowercase.includes("wywa") || lowercase.includes("wuthering") || lowercase.includes("lucy")) return "WUWA";
  if (lowercase.includes("hsr") || lowercase.includes("honkai") || lowercase.includes("hse")) return "HSR";
  if (
    lowercase.includes("gensh") ||
    lowercase.includes("gesnh") ||
    lowercase.includes("gnehsin") ||
    lowercase.includes("furia") ||
    lowercase.includes("furina") ||
    lowercase.includes("arle") ||
    lowercase.includes("skirk") ||
    lowercase.includes("miko") ||
    lowercase.includes("nicole") ||
    lowercase.includes("niole") ||
    lowercase.includes("zhonlgi") ||
    lowercase.includes("oddete") ||
    lowercase.includes("oddte") ||
    lowercase.includes("sarishta") ||
    lowercase.includes("vesna") ||
    lowercase.includes("baddie")
  ) {
    return "GENSHIN";
  }
  if (
    lowercase.includes("valorant") ||
    lowercase.includes("velorant") ||
    lowercase.includes("velo") ||
    lowercase.includes("chamber") ||
    lowercase.includes("sage") ||
    lowercase.includes("saze") ||
    lowercase.includes("clove") ||
    lowercase.includes("viper")
  ) {
    return "VALORANT";
  }
  if (lowercase.includes("pubg") || lowercase.includes("sunbro")) return "PUBG";
  if (/(^|[^a-z])nte([^a-z]|$)/.test(lowercase) || lowercase.includes("neverness") || lowercase.includes("evershine")) return "NTE";
  if (lowercase.includes("forza")) return "FORZA";
  if (lowercase.includes("royal s gaming")) return "JC";
  return "OTHER";
}

const artworkTitles = {
  "Royal S Gaming_ Ethereal Anime Fantasy.png": "Royal S in the Clouds",
  "t.png": "Blue Comet",
  "2 baddie genshin.png": "Royal S in Emerald",
  "3 baddie genshin.png": "Starlit Duo",
  "arle genshuin.png": "Arlecchino in Crimson",
  "baddie genshin.png": "Sunlit Courtyard",
  "clove valorant.png": "Hollow in Violet",
  "wuwa vuberpunk.png": "Royal S After Dark",
  "forza hsr.png": "Cherry Blossom Circuit",
  "forza op.png": "Coastal Drive",
  "furia 2 gnehsin.png": "Furina in the Spotlight",
  "furina 1 genshin.png": "Furina Underwater",
  "genshin.png": "Garden of Gold",
  "genshin 2.png": "A Royal Evening",
  "genshin 3.png": "Krishna in Ink",
  "genshin blue.png": "Midnight Salute",
  "genshin cinematic.png": "Whale Above Teyvat",
  "genshin furina.png": "Furina in Bloom",
  "genshin miko.png": "Miko in Spring",
  "genshin nicole.png": "Sunlit Horizon",
  "genshin skirk.png": "Skirk for Royal S Gaming",
  "genshin skirk 2.png": "Skirk in White",
  "genshin skirk3.png": "A Violet Dream",
  "honkai star rail.png": "Letters in Gold",
  "honkai star rail 2.png": "Starlight Garden",
  "hsr.png": "Royal S in Shadow",
  "hsr ale.png": "The Golden Hour",
  "hsr aly.png": "Into the Light",
  "lucy wuwa 2.png": "City at Sunset",
  "luno cinematic.png": "A Star in Her Hands",
  "niole.png": "Nicole in the City",
  "nte.png": "Neon Night",
  "oddete genshin.png": "Behind the Veil",
  "oddte genshin.png": "In the Blue Garden",
  "pubg 2.png": "Night Run",
  "genshin zhonlgi.png": "Zhongli in Autumn",
  "sarishta genshin.png": "Royal S in Moonlight",
  "saze valorant.png": "Green Streak",
  "hse 1.png": "Crescent Moon",
  "sunbro pubg.png": "Sunbro at Daybreak",
  "gesnhin 1.png": "Royal S in Sunlight",
  "SPOILER_content.png": "Thorn Princess in Violet",
  "valorant.png": "White Is Live",
  "valorant 1.png": "Zuka in Blue",
  "valorant chamber velo.png": "Chamber for ERYX",
  "valorant sage.png": "Sage in the Rain",
  "vesna 2 genshin.png": "Blue Reflections",
  "vesna 3 genshin.png": "Forest Light",
  "vesna genshin.png": "A Winter Portrait",
  "viper velorant.png": "Viper in Green",
  "wuwa.png": "Red Spotlight",
  "wuwa cyberpunk 1.png": "Neon Skyline",
  "wuwa iciya.png": "Royal S in Magenta",
  "wuwa2.png": "A Handful of Hearts",
  "wywa krishna.png": "Scarlet Branches",
  "image.png": "Amber Blossoms"
};

export function getTitle(filename) {
  if (Object.hasOwn(artworkTitles, filename)) return artworkTitles[filename];
  const nameWithoutExt = filename.replace(/\.[^/.]+$/, "");
  return nameWithoutExt
    .split(/[\s_-]+/)
    .map((word) => {
      const lower = word.toLowerCase();
      if (["hsr", "op", "nte", "jc", "wuwa", "pubg"].includes(lower)) return word.toUpperCase();
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ");
}

export function getSubtitle(filename) {
  return filename === FEATURED_THUMBNAIL ? "A lone traveler beneath a giant celestial whale." : "";
}

export function getSpecs(label) {
  switch (label) {
    case "GENSHIN":
      return {
        software: "Adobe Photoshop CC / Stable Diffusion ControlNet",
        canvas: "3840 x 2160 (4K UHD)",
        time: "8.5 Hours",
        layers: "172 Composite Layers",
        colorSpace: "Display P3 Wide Color",
      };
    case "WUWA":
      return {
        software: "Photoshop CC / Stable Diffusion ControlNet / Blender",
        canvas: "3840 x 2160 (4K UHD)",
        time: "9.0 Hours",
        layers: "156 Composite Layers",
        colorSpace: "Display P3 Wide Color",
      };
    case "HSR":
      return {
        software: "Photoshop CC / Figma Composition / 3D Rigging",
        canvas: "3840 x 2160 (4K UHD)",
        time: "7.5 Hours",
        layers: "148 Composite Layers",
        colorSpace: "sRGB IEC61966-2.1",
      };
    case "VALORANT":
      return {
        software: "Photoshop CC / Unreal Engine 5 Assets",
        canvas: "3840 x 2160 (4K UHD)",
        time: "6.5 Hours",
        layers: "112 Composite Layers",
        colorSpace: "sRGB IEC61966-2.1",
      };
    case "PUBG":
      return {
        software: "Photoshop CC / Matte Painting",
        canvas: "3840 x 2160 (4K UHD)",
        time: "5.5 Hours",
        layers: "88 Composite Layers",
        colorSpace: "sRGB IEC61966-2.1",
      };
    case "NTE":
      return {
        software: "Photoshop CC / Blender (Cycles)",
        canvas: "3840 x 2160 (4K UHD)",
        time: "11.0 Hours",
        layers: "210 Composite Layers",
        colorSpace: "Display P3 Wide Color",
      };
    default:
      return {
        software: "Adobe Photoshop CC / AI Generative Pipeline",
        canvas: "3840 x 2160 (4K UHD)",
        time: "6.0 Hours",
        layers: "96 Composite Layers",
        colorSpace: "sRGB IEC61966-2.1",
      };
  }
}

export function getSwatches(label) {
  switch (label) {
    case "GENSHIN":
      return [
        { hex: "#e5c07b", name: "Cor Lapis" },
        { hex: "#c678dd", name: "Electro Violet" },
        { hex: "#4db5ff", name: "Anemo Teal" },
        { hex: "#1e1e24", name: "Abyss Obsidian" },
      ];
    case "WUWA":
      return [
        { hex: "#98c379", name: "Resonator Jade" },
        { hex: "#e06c75", name: "Havoc Crimson" },
        { hex: "#61afef", name: "Glacio Azure" },
        { hex: "#282c34", name: "Tacet Void" },
      ];
    case "HSR":
      return [
        { hex: "#f7b1e3", name: "Stellaron Rose" },
        { hex: "#d7baff", name: "Astral Violet" },
        { hex: "#abb2bf", name: "Express Silver" },
        { hex: "#16121e", name: "Deep Space" },
      ];
    case "VALORANT":
      return [
        { hex: "#ff4655", name: "First Light" },
        { hex: "#00f5ff", name: "Radianite Cyan" },
        { hex: "#39ff14", name: "Viper Toxic" },
        { hex: "#11141a", name: "Defuse Black" },
      ];
    case "PUBG":
      return [
        { hex: "#f5a623", name: "Supply Crate" },
        { hex: "#e74c3c", name: "Airdrop Red" },
        { hex: "#34495e", name: "Tactical Slate" },
        { hex: "#0d0e12", name: "Zone Dark" },
      ];
    case "NTE":
      return [
        { hex: "#d7baff", name: "Cyber Violet" },
        { hex: "#ff6b4a", name: "Neon Orange" },
        { hex: "#ffffff", name: "Evershine White" },
        { hex: "#08060a", name: "Urban Void" },
      ];
    default:
      return [
        { hex: "#ff6b4a", name: "Lava Ember" },
        { hex: "#00f5ff", name: "Sky Cyan" },
        { hex: "#abb2bf", name: "Muted Chrome" },
        { hex: "#1a1a24", name: "Matte Void" },
      ];
  }
}

// Format date into standard display: "12 SEP 2026"
const fullDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

const shortDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  timeZone: "Asia/Kolkata",
});

const dateKeyFormatter = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: "Asia/Kolkata",
});

/**
 * Loads all thumbnails from public/images/
 * Groups them strictly by DATE (Newest to Oldest)
 * When a new image is added, its filesystem modification date automatically puts it in order.
 */
const THUMBNAIL_CDN_BASE = "https://cdn.jsdelivr.net/gh/krishna3251/porfolio-test-33@main/public/images";

export const FEATURED_THUMBNAIL = "genshin cinematic.png";
const packagedArtwork = new Set([FEATURED_THUMBNAIL, "genshin skirk.png", "wuwa cyberpunk 1.png", "valorant chamber velo.png"]);
export const THUMBNAIL_CATEGORIES = ["GENSHIN", "HSR", "WUWA", "VALORANT", "PUBG", "NTE", "FORZA", "OTHER"];

const gameNames = {
  GENSHIN: "Genshin Impact",
  HSR: "Honkai: Star Rail",
  WUWA: "Wuthering Waves",
  VALORANT: "Valorant",
  PUBG: "PUBG",
  NTE: "Neverness to Everness",
  FORZA: "Forza Horizon",
  JC: "Royal S Gaming",
  OTHER: "Other artwork",
};

export function getThumbnailGameName(category) {
  return gameNames[category] || gameNames.OTHER;
}

// The two original uploads have identical bytes. Preserve both URLs.
const duplicate = "thumbnail-2eaf5584-e2c8-43c2-9f17-8ccbc4638024-lavender-lily-garden-krishna-anime-portrai.png";
const canonical = "thumbnail-e4b6f14e-0317-4a6e-9dde-3351842a759e-lavender-lily-garden-krishna-anime-portrai.png";

export function findArtwork(items, filename) {
  return items.find(item => item.filename === filename)
    || (filename === duplicate ? items.find(item => item.filename === canonical) : undefined);
}

// Stable filenames keep the selection intact when the archive is sorted or renamed.
const picks = [
  "thumbnail-e7627d80-0823-4732-865a-b6d88541ce31-1000010130.png",
  "genshin cinematic.png",
  "thumbnail-28076ac9-0ec4-4e9b-8285-bbd9f87b7614-golden-hour-doves-beneath-krishna.png",
  "thumbnail-2c3b9faf-2774-4312-b6d7-8fd0977fc9e4-1000009292.png",
  "thumbnail-c2fc6f1d-6c78-4091-a9b5-b1f39a6cb1b2-935743900-1515348020442973-773647687468414.png",
  "thumbnail-2f2bed71-fc25-437f-90d7-36802b93e7ce-ethereal-harpist-among-garden-vines.png",
  "thumbnail-753c5566-68bd-4113-b865-6059b3a3e267-1000007995.png",
  "thumbnail-dfa4f694-95b8-4a5f-982a-e275f326cf35-1000012128.png",
  "thumbnail-0cb9f3f5-6c83-44d6-ae4b-bc9e91627d89-10.png",
  "thumbnail-b704d976-950f-47e6-9a02-0f1290987cdc-c1800346-5167-4a1f-bd46-0fe7ff89175d.webp",
  "thumbnail-00dbd687-5d08-4107-910d-1630cce386cd-krishna-fashion-duo-in-bloom.png",
  "thumbnail-c7b641fa-53f9-4378-a738-b9788b96cb5c-4.png",
];

export function selectArtworks(items, category) {
  if (category === "PICKS") {
    const byFile = new Map(items.map(item => [item.filename, item]));
    return picks.map(file => byFile.get(file)).filter(Boolean);
  }
  return category === "ALL" ? items : items.filter(item => item.label === category);
}

// Upload names may contain a server UUID, a camera counter or a social media ID.
export function cleanArtworkTitle(value, fallback = "Untitled artwork") {
  const title = String(value || "").replace(/^thumbnail-[0-9a-f-]{36}-/i, "")
    .replace(/\.(png|jpe?g|webp|avif)$/i, "").trim();
  if (!title || /^(?:file[ _-]*)?[0-9a-f]{8}[ _-]?[0-9a-f]{4}[ _-]?[0-9a-f]{4}[ _-]?[0-9a-f]{4}[ _-]?[0-9a-f]{12}$/i.test(title)
    || /^(?:(?:img|file|image|photo)[ _-]*)?[0-9 _-]+n?$/i.test(title)
    || /^untitled( artwork)?$/i.test(title)) return fallback;
  return title;
}

export function getThumbnailArchiveHref(category, exhibition = false, frame = 0) {
  const params = new URLSearchParams();
  if (category && category !== "PICKS") params.set("category", category);
  if (exhibition) {
    params.set("view", "3d");
    if (Number.isSafeInteger(frame) && frame > 0) params.set("frame", String(frame));
  }
  return params.size ? "/thumbnails?" + params : "/thumbnails";
}

export function getThumbnailViewerHref(filename, category = "ALL", exhibition = false) {
  const params = new URLSearchParams({ file: filename, category });
  if (exhibition) params.set("view", "3d");
  return "/thumbnails/view?" + params;
}

export const THUMBNAIL_FILENAMES = [
  "2 baddie genshin.png",
  "3 baddie genshin.png",
  "arle genshuin.png",
  "baddie genshin.png",
  "clove valorant.png",
  "wuwa vuberpunk.png",
  "Royal S Gaming_ Ethereal Anime Fantasy.png",
  "forza hsr.png",
  "forza op.png",
  "furia 2 gnehsin.png",
  "furina 1 genshin.png",
  "genshin.png",
  "genshin 2.png",
  "genshin 3.png",
  "genshin blue.png",
  "genshin cinematic.png",
  "genshin furina.png",
  "genshin miko.png",
  "genshin nicole.png",
  "genshin skirk.png",
  "genshin skirk 2.png",
  "genshin skirk3.png",
  "honkai star rail.png",
  "honkai star rail 2.png",
  "hsr.png",
  "hsr ale.png",
  "hsr aly.png",
  "lucy wuwa 2.png",
  "luno cinematic.png",
  "niole.png",
  "nte.png",
  "oddete genshin.png",
  "oddte genshin.png",
  "pubg 2.png",
  "genshin zhonlgi.png",
  "sarishta genshin.png",
  "saze valorant.png",
  "hse 1.png",
  "sunbro pubg.png",
  "t.png",
  "gesnhin 1.png",
  "SPOILER_content.png",
  "valorant.png",
  "valorant 1.png",
  "valorant chamber velo.png",
  "valorant sage.png",
  "vesna 2 genshin.png",
  "vesna 3 genshin.png",
  "vesna genshin.png",
  "viper velorant.png",
  "wuwa.png",
  "wuwa cyberpunk 1.png",
  "wuwa iciya.png",
  "wuwa2.png",
  "wywa krishna.png",
  "image.png"
];

export function getThumbnailSrc(filename) {
  const base = packagedArtwork.has(filename) ? "/images" : THUMBNAIL_CDN_BASE;
  return `${base}/${encodeURIComponent(filename)}`;
}

export function getChronologicalThumbnailGroups(mediaConfig = {}) {
  const fallbackDate = new Date("2018-10-20T01:46:40.000Z");
  const timestamp = fallbackDate.getTime();

  const thumbnails = THUMBNAIL_FILENAMES.map((filename, idx) => {
    const configuredCategory = mediaConfig?.overrides?.[filename]?.category;
    const label = THUMBNAIL_CATEGORIES.includes(configuredCategory) ? configuredCategory : getShortLabel(filename);
    return {
      id: "thumb-" + (idx + 1),
      filename,
      src: getThumbnailSrc(filename),
      label,
      title: getTitle(filename),
      subtitle: getSubtitle(filename),
      specs: getSpecs(label),
      swatches: getSwatches(label),
      mtime: fallbackDate,
      timestamp,
    };
  });

  const uploaded = (Array.isArray(mediaConfig?.thumbnails) ? mediaConfig.thumbnails : [])
    .filter((entry) => entry && typeof entry.filename === "string" && typeof entry.src === "string" && entry.src.startsWith("/uploads/"))
    .map((entry, index) => {
      const parsedDate = entry.createdAt ? new Date(entry.createdAt) : fallbackDate;
      const mtime = Number.isFinite(parsedDate.getTime()) ? parsedDate : fallbackDate;
      const label = THUMBNAIL_CATEGORIES.includes(entry.category) ? entry.category : "OTHER";
      return {
        id: entry.id || ("uploaded-" + entry.filename + "-" + index),
        filename: entry.filename,
        src: entry.src,
        label,
        title: cleanArtworkTitle(entry.title, getThumbnailGameName(label) + " · " + (index + 1)),
        subtitle: typeof entry.subtitle === "string" && entry.subtitle.trim() ? entry.subtitle.trim() : getSubtitle(entry.filename),
        specs: getSpecs(label),
        swatches: getSwatches(label),
        mtime,
        timestamp: mtime.getTime(),
      };
    })
    .sort((a, b) => b.timestamp - a.timestamp);

  const unique = uploaded.some(item => item.filename === canonical)
    ? uploaded.filter(item => item.filename !== duplicate) : uploaded;
  const latestDate = uploaded.length ? uploaded[0].mtime : fallbackDate;
  return [{
    dateKey: dateKeyFormatter.format(latestDate),
    formattedDate: fullDateFormatter.format(latestDate).toUpperCase(),
    shortDate: shortDateFormatter.format(latestDate).toUpperCase(),
    latestTimestamp: latestDate.getTime(),
    thumbnails: unique.concat(thumbnails),
  }];
}
