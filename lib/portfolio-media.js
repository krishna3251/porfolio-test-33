const CDN_PREFIX = "https://cdn.jsdelivr.net/gh/krishna3251/porfolio-test-33@main/public";

export function normalizeLocalMediaSrc(src) {
  if (typeof src !== "string") return "";
  let clean = src;
  if (clean.startsWith(CDN_PREFIX + "/uploads/")) {
    clean = clean.slice(CDN_PREFIX.length);
  }
  // Serve runtime uploads via dynamic API route so newly uploaded images
  // work immediately in both `next dev` and `next start` without rebuilds.
  if (clean.startsWith("/uploads/")) {
    return "/api/uploads/" + clean.slice("/uploads/".length);
  }
  return clean;
}

export function portfolioImage(rawSrc, settings = {}, fallbackFit = "cover") {
  const src = normalizeLocalMediaSrc(rawSrc);
  if (!src || settings?.visible === false) return null;
  const scale = Math.min(2.5, Math.max(0.5, Number(settings?.scale) || 1));
  const style = {
    objectFit: settings?.fit || fallbackFit,
    objectPosition: `${settings?.positionX ?? 50}% ${settings?.positionY ?? 50}%`,
    opacity: settings?.opacity ?? 1,
  };
  if (Math.abs(scale - 1) > 0.005) {
    style.transform = `scale(${scale})`;
  }
  return {
    src,
    unoptimized: !src.startsWith("/") || src.startsWith("/api/uploads/"),
    style,
  };
}
