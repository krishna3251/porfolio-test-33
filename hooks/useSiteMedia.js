"use client";

import { useEffect, useState } from "react";

const EMPTY_MEDIA = { version: 1, design: { theme: "forest-lime" }, copy: {}, slots: {}, overrides: {}, thumbnails: [] };

let siteMediaValue = null;
let siteMediaPromise = null;

export function invalidateSiteMediaCache() {
  siteMediaValue = null;
  siteMediaPromise = null;
}

export function loadSiteMedia({ force = false } = {}) {
  if (force) {
    siteMediaPromise = null;
    siteMediaValue = null;
  }
  if (siteMediaValue) return Promise.resolve(siteMediaValue);
  if (siteMediaPromise) return siteMediaPromise;

  siteMediaPromise = fetch(`/api/site-media?v=${Date.now()}`, { cache: "no-store" })
    .then((response) => {
      if (!response.ok) throw new Error("Could not load media configuration");
      return response.json();
    })
    .then((data) => {
      siteMediaValue =
        data && typeof data === "object" ? { ...EMPTY_MEDIA, ...data } : EMPTY_MEDIA;
      return siteMediaValue;
    })
    .catch(() => {
      siteMediaPromise = null;
      return EMPTY_MEDIA;
    });
  return siteMediaPromise;
}

export default function useSiteMedia(initialData = null) {
  const [media, setMedia] = useState(() => siteMediaValue || initialData || EMPTY_MEDIA);
  const [loaded, setLoaded] = useState(Boolean(siteMediaValue || initialData));

  useEffect(() => {
    let alive = true;
    loadSiteMedia().then((data) => {
      if (!alive) return;
      setMedia(data);
      setLoaded(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  return { media, loaded };
}
