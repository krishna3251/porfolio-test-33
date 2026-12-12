"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import KMonogram from "@/components/KMonogram";
import { invalidateSiteMediaCache } from "@/hooks/useSiteMedia";
import { normalizeLocalMediaSrc } from "@/lib/portfolio-media";
import { THUMBNAIL_FILENAMES, cleanArtworkTitle, getShortLabel, getThumbnailSrc } from "@/lib/thumbnails";

const CATEGORIES = [
  { value: "GENSHIN", label: "Genshin Impact" },
  { value: "WUWA", label: "Wuthering Waves" },
  { value: "HSR", label: "Honkai: Star Rail" },
  { value: "VALORANT", label: "Valorant" },
  { value: "PUBG", label: "PUBG" },
  { value: "NTE", label: "Neverness to Everness (NTE)" },
  { value: "FORZA", label: "Forza Horizon" },
  { value: "OTHER", label: "Other" },
];

async function prepareUploadPayload(file) {
  // Auto-compress oversized images (> 3.0 MB) in the browser to crisp WebP so uploads never fail
  if (file.size > 3_000_000 && typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      const maxDim = 2200;
      const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext("2d");
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close?.();
      const blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, "image/webp", 0.88)
      );
      if (blob && blob.size < file.size) {
        const data = await fileToBase64(blob);
        return {
          filename: file.name.replace(/\.[^.]+$/, ".webp"),
          contentType: "image/webp",
          data,
        };
      }
    } catch {
      // Fall back to original file
    }
  }
  const data = await fileToBase64(file);
  return {
    filename: file.name,
    contentType: file.type || "image/png",
    data,
  };
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const comma = result.indexOf(",");
      if (comma < 0) return reject(new Error("Could not read file."));
      resolve(result.slice(comma + 1));
    };
    reader.onerror = () => reject(new Error("Browser failed to read image."));
    reader.readAsDataURL(file);
  });
}

function inferCategory(name) {
  const n = String(name || "").toLowerCase();
  if (/forza/.test(n)) return "FORZA";
  if (/valorant|velorant|chamber|clove|viper|sage|saze/.test(n)) return "VALORANT";
  if (/wuwa|wuthering|wywa|lucy/.test(n)) return "WUWA";
  if (/honkai|star.?rail|hsr/.test(n)) return "HSR";
  if (/pubg|sunbro/.test(n)) return "PUBG";
  if (/nte|neverness|evershine/.test(n)) return "NTE";
  if (/genshin|furina|arle|skirk|miko|zhongli|vesna/.test(n)) return "GENSHIN";
  return "OTHER";
}

function titleFromFilename(name) {
  return cleanArtworkTitle(name)
    .replace(/\.[^.]+$/, "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

function defaultThumbSettings(filename, src) {
  return {
    label: filename,
    group: "Thumbnails",
    src: normalizeLocalMediaSrc(src || getThumbnailSrc(filename)),
    fit: "cover",
    positionX: 50,
    positionY: 50,
    scale: 1,
    opacity: 1,
    overlayColor: "#0f1f10",
    overlayOpacity: 0,
    visible: true,
  };
}

export default function AdminStudio() {
  const replaceFileRef = useRef(null);
  const uploadQueueRef = useRef(null);
  const stageRef = useRef(null);

  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");

  const [config, setConfig] = useState(null);
  const [savedSnapshot, setSavedSnapshot] = useState("");
  const [mode, setMode] = useState("local");
  const [tab, setTab] = useState("images");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  // Images & Framing state
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [selected, setSelected] = useState({ kind: "slot", key: "heroShowcase" });
  const [pendingReplace, setPendingReplace] = useState(null);
  const [draggingFocal, setDraggingFocal] = useState(false);
  const [dragOverReplace, setDragOverReplace] = useState(false);

  // Thumbnail library picker state
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerSearch, setPickerSearch] = useState("");
  const [pickerCategory, setPickerCategory] = useState("ALL");

  // Batch upload queue state
  const [queue, setQueue] = useState([]);
  const [dragOverQueue, setDragOverQueue] = useState(false);

  const loadConfig = useCallback(async () => {
    const res = await fetch("/api/admin/media", {
      cache: "no-store",
      credentials: "same-origin",
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Sign-in required.");
    setConfig(data.config);
    setSavedSnapshot(JSON.stringify(data.config));
    setMode(data.mode || "local");
    setAuthenticated(true);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/admin/media", {
      cache: "no-store",
      credentials: "same-origin",
      signal: controller.signal,
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Sign-in required.");
        setConfig(data.config);
        setSavedSnapshot(JSON.stringify(data.config));
        setMode(data.mode || "local");
        setAuthenticated(true);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setAuthenticated(false);
      })
      .finally(() => {
        if (!controller.signal.aborted) setChecking(false);
      });
    return () => controller.abort();
  }, []);

  const hasChanges = Boolean(
    config && (JSON.stringify(config) !== savedSnapshot || pendingReplace)
  );

  // Full thumbnail library (uploaded + built-in) for picking into any slot
  const thumbnailLibrary = useMemo(() => {
    if (!config) return [];
    const uploaded = (config.thumbnails || []).map((t) => ({
      id: t.id || t.filename,
      filename: t.filename,
      title: t.title || titleFromFilename(t.filename),
      category: t.category || "OTHER",
      src: normalizeLocalMediaSrc(config.overrides?.[t.filename]?.src || t.src),
    }));
    const builtIn = THUMBNAIL_FILENAMES.map((filename) => ({
      id: "builtin-" + filename,
      filename,
      title: titleFromFilename(filename),
      category: getShortLabel(filename),
      src: normalizeLocalMediaSrc(
        config.overrides?.[filename]?.src || getThumbnailSrc(filename)
      ),
    }));
    return [...uploaded, ...builtIn];
  }, [config]);

  const filteredPickerItems = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    return thumbnailLibrary.filter((item) => {
      if (pickerCategory !== "ALL" && item.category !== pickerCategory) return false;
      if (q && !item.title.toLowerCase().includes(q) && !item.filename.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [pickerCategory, pickerSearch, thumbnailLibrary]);

  // Unified list of editable slots + thumbnails
  const entries = useMemo(() => {
    if (!config) return [];
    const slotList = Object.entries(config.slots || {}).map(([key, value]) => ({
      kind: "slot",
      key,
      label: value.label || key,
      group: value.group || "Site slots",
      src: normalizeLocalMediaSrc(value.src || ""),
      settings: value,
    }));

    const thumbEntries = thumbnailLibrary.map((t) => ({
      kind: "thumbnail",
      key: t.filename,
      label: t.title,
      group: "Thumbnails",
      src: t.src,
      settings: {
        ...defaultThumbSettings(t.filename, t.src),
        ...config.overrides?.[t.filename],
      },
    }));

    return [...slotList, ...thumbEntries];
  }, [config, thumbnailLibrary]);

  const groups = useMemo(() => {
    const set = new Set(["ALL"]);
    entries.forEach((e) => set.add(e.group));
    return Array.from(set);
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((item) => {
      if (filter !== "ALL" && item.group !== filter) return false;
      if (q && !item.label.toLowerCase().includes(q) && !item.key.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [entries, filter, search]);

  const currentEntry =
    entries.find((e) => e.kind === selected.kind && e.key === selected.key) ||
    entries[0] ||
    null;

  const updateCurrentSetting = useCallback(
    (patch) => {
      if (!currentEntry) return;
      setConfig((prev) => {
        if (!prev) return prev;
        if (currentEntry.kind === "slot") {
          return {
            ...prev,
            slots: {
              ...prev.slots,
              [currentEntry.key]: {
                ...prev.slots[currentEntry.key],
                ...patch,
              },
            },
          };
        }
        const existing =
          prev.overrides?.[currentEntry.key] ||
          defaultThumbSettings(currentEntry.key, currentEntry.src);
        return {
          ...prev,
          overrides: {
            ...prev.overrides,
            [currentEntry.key]: { ...existing, ...patch },
          },
        };
      });
    },
    [currentEntry]
  );

  const assignSrcToSlot = (slotKey, src, label) => {
    setConfig((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        slots: {
          ...prev.slots,
          [slotKey]: {
            ...prev.slots[slotKey],
            src: normalizeLocalMediaSrc(src),
          },
        },
      };
    });
    setNotice(`Assigned "${label}" to ${slotKey}. Click Save changes to publish.`);
  };

  const handleFocalPointer = useCallback(
    (clientX, clientY) => {
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      const x = Math.round(Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100)));
      const y = Math.round(Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100)));
      updateCurrentSetting({ positionX: x, positionY: y });
    },
    [updateCurrentSetting]
  );

  const handleSave = useCallback(async () => {
    if (!config || busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      let upload = null;
      if (pendingReplace && currentEntry) {
        upload = await prepareUploadPayload(pendingReplace.file);
      }
      const res = await fetch("/api/admin/media", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          config,
          upload,
          target: upload && currentEntry ? { kind: currentEntry.kind, key: currentEntry.key } : undefined,
        }),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(result.error || "Could not save changes.");
      setConfig(result.config);
      setSavedSnapshot(JSON.stringify(result.config));
      invalidateSiteMediaCache();
      if (pendingReplace?.previewUrl) URL.revokeObjectURL(pendingReplace.previewUrl);
      setPendingReplace(null);
      setNotice(result.message || "Saved.");
    } catch (err) {
      setError(err.message || "Save failed.");
    } finally {
      setBusy(false);
    }
  }, [busy, config, currentEntry, pendingReplace]);

  // Ctrl+S / Cmd+S shortcut
  useEffect(() => {
    if (!authenticated) return;
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (hasChanges && !busy) handleSave();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [authenticated, busy, handleSave, hasChanges]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    setBusy(true);
    try {
      const res = await fetch("/api/admin/session", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not sign in.");
      setPassword("");
      await loadConfig();
    } catch (err) {
      setLoginError(err.message || "Sign-in failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/session", { method: "DELETE", credentials: "same-origin" });
    setAuthenticated(false);
    setConfig(null);
    setNotice("");
    setError("");
  };

  const addFilesToQueue = (files) => {
    const list = Array.from(files || []).filter((f) => f.type.startsWith("image/"));
    if (!list.length) return;
    setQueue((prev) => [
      ...prev,
      ...list.map((file) => ({
        id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        file,
        previewUrl: URL.createObjectURL(file),
        title: titleFromFilename(file.name),
        category: inferCategory(file.name),
      })),
    ]);
  };

  const publishQueue = async () => {
    if (!queue.length || !config || busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const stagedItems = [];
      for (const item of queue) {
        const payload = await prepareUploadPayload(item.file);
        const stageRes = await fetch("/api/admin/media", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "stage-thumbnail",
            title: item.title,
            upload: payload,
          }),
        });
        const stageData = await stageRes.json().catch(() => ({}));
        if (!stageRes.ok) throw new Error(stageData.error || `Failed to upload ${item.title}`);
        stagedItems.push({
          filename: stageData.staged.filename,
          blobSha: stageData.staged.blobSha,
          title: item.title,
          category: item.category,
          subtitle: "",
        });
      }

      const pubRes = await fetch("/api/admin/media", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "publish-thumbnail-batch",
          config,
          thumbnails: stagedItems,
        }),
      });
      const pubData = await pubRes.json().catch(() => ({}));
      if (!pubRes.ok) throw new Error(pubData.error || "Could not publish thumbnails.");

      queue.forEach((q) => URL.revokeObjectURL(q.previewUrl));
      setQueue([]);
      setConfig(pubData.config);
      setSavedSnapshot(JSON.stringify(pubData.config));
      invalidateSiteMediaCache();
      setNotice(pubData.message || "Thumbnails published.");
    } catch (err) {
      setError(err.message || "Upload failed.");
    } finally {
      setBusy(false);
    }
  };

  const updateUploadedThumbnail = (filename, patch) => {
    setConfig((prev) => ({
      ...prev,
      thumbnails: (prev.thumbnails || []).map((t) =>
        t.filename === filename ? { ...t, ...patch } : t
      ),
    }));
  };

  const removeUploadedThumbnail = (filename) => {
    setConfig((prev) => ({
      ...prev,
      thumbnails: (prev.thumbnails || []).filter((t) => t.filename !== filename),
    }));
  };

  if (checking) {
    return (
      <div className="admin-gate">
        <div className="admin-gate-panel">
          <div className="admin-mark">
            <KMonogram size={22} />
          </div>
          <p className="admin-eyebrow">Admin Studio</p>
          <h1>Loading workspace…</h1>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="admin-gate">
        <div className="admin-gate-panel">
          <div className="admin-mark">
            <KMonogram size={22} />
          </div>
          <p className="admin-eyebrow">Krishna · Private Studio</p>
          <h1>
            Sign in to <em>manage media.</em>
          </h1>
          <form className="admin-gate-form" onSubmit={handleLogin}>
            <div className="admin-input-wrap">
              <label htmlFor="admin-password" className="sr-only">
                Admin password
              </label>
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                className="admin-input"
                placeholder="Enter studio password…"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="admin-eye-btn"
                onClick={() => setShowPassword((v) => !v)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {loginError && (
              <div className="admin-alert admin-alert--error" role="alert">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              className="studio-btn studio-btn--primary"
              disabled={busy || !password}
            >
              {busy ? "Signing in…" : "Unlock Studio"}
            </button>
          </form>

          <Link
            href="/"
            style={{
              fontFamily: "var(--font-mono, monospace)",
              fontSize: 11,
              color: "#9aa39a",
            }}
          >
            ← Back to portfolio
          </Link>
        </div>
      </div>
    );
  }

  const previewSrc = pendingReplace?.previewUrl || currentEntry?.src || "";
  const curSettings = currentEntry?.settings || {};

  return (
    <div>
      <header className="studio-topbar">
        <div className="studio-topbar-inner">
          <div className="studio-brand">
            <span className="admin-mark" aria-hidden="true">
              <KMonogram size={20} />
            </span>
            <div>
              <strong style={{ display: "block", fontSize: 14 }}>Admin Studio</strong>
              <span className="studio-mode-badge">
                {mode === "local" ? "Local Mode · Saves to disk" : "GitHub Mode · Publishes to main"}
              </span>
            </div>
          </div>

          <div className="studio-tabs" role="tablist" aria-label="Studio sections">
            {[
              ["images", "Images & Framing"],
              ["copy", "Site Copy"],
              ["upload", "Thumbnails"],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                className="studio-tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="studio-actions">
            {hasChanges && (
              <button
                type="button"
                className="studio-btn"
                onClick={() => {
                  setConfig(JSON.parse(savedSnapshot));
                  setPendingReplace(null);
                  setNotice("Reverted unsaved changes.");
                }}
              >
                Revert
              </button>
            )}
            <button
              type="button"
              className="studio-btn studio-btn--primary"
              disabled={!hasChanges || busy}
              onClick={handleSave}
            >
              {busy ? "Saving…" : hasChanges ? "Save changes" : "Saved"}
            </button>
            <Link href="/" className="studio-btn">
              View site ↗
            </Link>
            <button type="button" className="studio-btn" onClick={handleLogout}>
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="studio-main" id="main-content">
        {error && (
          <div className="admin-alert admin-alert--error" role="alert">
            {error}
          </div>
        )}
        {notice && (
          <div className="admin-alert admin-alert--ok" role="status">
            {notice}
          </div>
        )}

        {/* TAB 1: IMAGES & FRAMING */}
        {tab === "images" && currentEntry && (
          <div className="studio-split">
            <aside className="studio-card">
              <input
                type="search"
                className="admin-input"
                placeholder="Search slots or thumbnails…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search media slots"
              />
              <div className="studio-filter-row" role="group" aria-label="Filter by group">
                {groups.map((g) => (
                  <button
                    key={g}
                    type="button"
                    className="studio-pill"
                    aria-pressed={filter === g}
                    onClick={() => setFilter(g)}
                  >
                    {g}
                  </button>
                ))}
              </div>
              <div className="studio-asset-list">
                {filteredEntries.map((item) => {
                  const active =
                    currentEntry.kind === item.kind && currentEntry.key === item.key;
                  return (
                    <button
                      key={`${item.kind}:${item.key}`}
                      type="button"
                      className="studio-asset-item"
                      aria-current={active ? "true" : undefined}
                      onClick={() => {
                        setSelected({ kind: item.kind, key: item.key });
                        setPendingReplace(null);
                      }}
                    >
                      {item.src ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={item.src} alt="" className="studio-asset-thumb" loading="lazy" />
                      ) : (
                        <span className="studio-asset-thumb" />
                      )}
                      <span className="studio-asset-meta">
                        <strong>{item.label}</strong>
                        <small>{item.group}</small>
                      </span>
                    </button>
                  );
                })}
              </div>
            </aside>

            <section className="studio-card studio-stage-wrap">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                <div>
                  <p className="admin-eyebrow" style={{ marginBottom: 4 }}>
                    {currentEntry.group}
                  </p>
                  <h2 style={{ margin: 0, fontSize: 22, fontWeight: 400 }}>
                    {currentEntry.label}
                  </h2>
                </div>
                <span style={{ fontFamily: "var(--font-mono, monospace)", fontSize: 11, color: "#9aa39a" }}>
                  Drag on image to set focal point ({Math.round(curSettings.positionX ?? 50)}%,{" "}
                  {Math.round(curSettings.positionY ?? 50)}%)
                </span>
              </div>

              <div
                ref={stageRef}
                className="studio-focal-stage"
                onPointerDown={(e) => {
                  setDraggingFocal(true);
                  handleFocalPointer(e.clientX, e.clientY);
                }}
                onPointerMove={(e) => {
                  if (draggingFocal) handleFocalPointer(e.clientX, e.clientY);
                }}
                onPointerUp={() => setDraggingFocal(false)}
                onPointerLeave={() => setDraggingFocal(false)}
              >
                {previewSrc && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewSrc}
                    alt={currentEntry.label}
                    className="studio-focal-img"
                    style={{
                      objectFit: curSettings.fit || "cover",
                      objectPosition: `${curSettings.positionX ?? 50}% ${curSettings.positionY ?? 50}%`,
                      transform: `scale(${curSettings.scale ?? 1})`,
                      opacity: curSettings.visible === false ? 0.25 : curSettings.opacity ?? 1,
                    }}
                  />
                )}
                <span
                  className="studio-crosshair"
                  aria-hidden="true"
                  style={{
                    left: `${curSettings.positionX ?? 50}%`,
                    top: `${curSettings.positionY ?? 50}%`,
                  }}
                />
              </div>

              <div className="studio-controls-grid">
                <div className="studio-field">
                  <label htmlFor="zoom-range">
                    <span>Zoom</span>
                    <span>{Number(curSettings.scale ?? 1).toFixed(2)}×</span>
                  </label>
                  <input
                    id="zoom-range"
                    type="range"
                    min="0.5"
                    max="2.2"
                    step="0.02"
                    className="studio-range"
                    value={curSettings.scale ?? 1}
                    onChange={(e) => updateCurrentSetting({ scale: Number(e.target.value) })}
                  />
                </div>

                <div className="studio-field">
                  <label>
                    <span>Fit &amp; Visibility</span>
                    <span>{curSettings.visible === false ? "Hidden" : "Visible"}</span>
                  </label>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button
                      type="button"
                      className="studio-pill"
                      aria-pressed={(curSettings.fit || "cover") === "cover"}
                      onClick={() => updateCurrentSetting({ fit: "cover" })}
                    >
                      Cover
                    </button>
                    <button
                      type="button"
                      className="studio-pill"
                      aria-pressed={curSettings.fit === "contain"}
                      onClick={() => updateCurrentSetting({ fit: "contain" })}
                    >
                      Contain
                    </button>
                    <button
                      type="button"
                      className="studio-pill"
                      aria-pressed={curSettings.visible !== false}
                      onClick={() =>
                        updateCurrentSetting({ visible: curSettings.visible === false })
                      }
                    >
                      {curSettings.visible === false ? "Hidden" : "Visible"}
                    </button>
                    <button
                      type="button"
                      className="studio-pill"
                      onClick={() =>
                        updateCurrentSetting({
                          positionX: 50,
                          positionY: 50,
                          scale: 1,
                          fit: "cover",
                          visible: true,
                        })
                      }
                    >
                      Reset
                    </button>
                  </div>
                </div>
              </div>

              {/* Dual Source Actions: Pick from Thumbnails OR Upload from PC */}
              <div className="studio-source-bar">
                <button
                  type="button"
                  className={`studio-btn ${pickerOpen ? "studio-btn--primary" : ""}`}
                  style={{ minHeight: 54, borderRadius: 12 }}
                  aria-expanded={pickerOpen}
                  onClick={() => setPickerOpen((v) => !v)}
                >
                  {pickerOpen ? "Close Thumbnail Library" : "Choose from Thumbnail Library"}
                </button>

                <div
                  className={`studio-dropzone ${dragOverReplace ? "studio-dropzone--over" : ""}`}
                  style={{ padding: "14px 16px" }}
                  onClick={() => replaceFileRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverReplace(true);
                  }}
                  onDragLeave={() => setDragOverReplace(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOverReplace(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file && file.type.startsWith("image/")) {
                      setPendingReplace({ file, previewUrl: URL.createObjectURL(file) });
                    }
                  }}
                >
                  <input
                    ref={replaceFileRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/avif"
                    hidden
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setPendingReplace({ file, previewUrl: URL.createObjectURL(file) });
                      }
                    }}
                  />
                  {pendingReplace ? (
                    <p style={{ margin: 0, color: "#c6f19d", fontSize: 13 }}>
                      PC file ready: <strong>{pendingReplace.file.name}</strong>
                    </p>
                  ) : (
                    <p style={{ margin: 0, color: "#9aa39a", fontSize: 13 }}>
                      Upload from PC (drop image or click · max 3.4 MB)
                    </p>
                  )}
                </div>
              </div>

              {/* Interactive Thumbnail Library Picker */}
              {pickerOpen && (
                <div className="studio-picker-drawer" aria-label="Choose image from thumbnail library">
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                    <input
                      type="search"
                      className="admin-input"
                      style={{ flex: "1 1 200px" }}
                      placeholder="Search 87+ thumbnails…"
                      value={pickerSearch}
                      onChange={(e) => setPickerSearch(e.target.value)}
                    />
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {["ALL", ...CATEGORIES.map((c) => c.value)].map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          className="studio-pill"
                          aria-pressed={pickerCategory === cat}
                          onClick={() => setPickerCategory(cat)}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="studio-picker-grid">
                    {filteredPickerItems.map((thumb) => (
                      <button
                        key={thumb.id}
                        type="button"
                        className="studio-picker-tile"
                        aria-pressed={previewSrc === thumb.src}
                        onClick={() => {
                          setPendingReplace(null);
                          updateCurrentSetting({ src: thumb.src });
                          setNotice(
                            `Selected "${thumb.title}" for ${currentEntry.label}. Click Save changes.`
                          );
                        }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={thumb.src} alt={thumb.title} loading="lazy" />
                        <span>{thumb.title}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </div>
        )}

        {/* TAB 2: SITE COPY */}
        {tab === "copy" && config && (
          <section className="studio-card">
            <p className="admin-eyebrow">Homepage &amp; About Text</p>
            <h2 style={{ margin: "6px 0 20px", fontSize: 22, fontWeight: 400 }}>
              Edit site copy
            </h2>

            <div className="studio-copy-grid">
              {[
                ["heroEyebrow", "Hero Eyebrow", false, 180],
                ["heroDescription", "Hero Description", true, 500],
                ["profileLead", "About Lead Line", false, 180],
                ["profileBody", "About Bio", true, 500],
              ].map(([key, label, multiline, max]) => {
                const val = config.copy?.[key] || "";
                return (
                  <div key={key} className="studio-field">
                    <label htmlFor={`copy-${key}`}>
                      <span>{label}</span>
                      <span>
                        {val.length} / {max}
                      </span>
                    </label>
                    {multiline ? (
                      <textarea
                        id={`copy-${key}`}
                        className="admin-textarea"
                        maxLength={max}
                        value={val}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            copy: { ...prev.copy, [key]: e.target.value },
                          }))
                        }
                      />
                    ) : (
                      <input
                        id={`copy-${key}`}
                        type="text"
                        className="admin-input"
                        maxLength={max}
                        value={val}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            copy: { ...prev.copy, [key]: e.target.value },
                          }))
                        }
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* TAB 3: ADD & EDIT THUMBNAILS */}
        {tab === "upload" && config && (
          <section className="studio-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
              <div>
                <p className="admin-eyebrow">Thumbnail Manager</p>
                <h2 style={{ margin: "4px 0 0", fontSize: 22, fontWeight: 400 }}>
                  Upload from PC or edit existing thumbnails
                </h2>
              </div>
              {queue.length > 0 && (
                <button
                  type="button"
                  className="studio-btn studio-btn--primary"
                  disabled={busy}
                  onClick={publishQueue}
                >
                  {busy
                    ? "Publishing…"
                    : `Publish ${queue.length} thumbnail${queue.length === 1 ? "" : "s"}`}
                </button>
              )}
            </div>

            <div
              className={`studio-dropzone ${dragOverQueue ? "studio-dropzone--over" : ""}`}
              onClick={() => uploadQueueRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverQueue(true);
              }}
              onDragLeave={() => setDragOverQueue(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOverQueue(false);
                addFilesToQueue(e.dataTransfer.files);
              }}
            >
              <input
                ref={uploadQueueRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/avif"
                multiple
                hidden
                onChange={(e) => addFilesToQueue(e.target.files)}
              />
              <p style={{ margin: 0, color: "#c6f19d", fontSize: 14 }}>
                Drop artwork files from your PC here or click to browse (PNG, JPG, WebP, AVIF · max 3.4 MB)
              </p>
            </div>

            {queue.length > 0 && (
              <div className="studio-queue-grid">
                {queue.map((item) => (
                  <div key={item.id} className="studio-queue-card">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.previewUrl} alt={item.title} />
                    <div className="studio-queue-body">
                      <input
                        type="text"
                        className="admin-input"
                        value={item.title}
                        aria-label="Artwork title"
                        onChange={(e) =>
                          setQueue((prev) =>
                            prev.map((q) =>
                              q.id === item.id ? { ...q, title: e.target.value } : q
                            )
                          )
                        }
                      />
                      <select
                        className="admin-select"
                        value={item.category}
                        aria-label="Game category"
                        onChange={(e) =>
                          setQueue((prev) =>
                            prev.map((q) =>
                              q.id === item.id ? { ...q, category: e.target.value } : q
                            )
                          )
                        }
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c.value} value={c.value}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        className="studio-btn studio-btn--danger"
                        onClick={() => {
                          URL.revokeObjectURL(item.previewUrl);
                          setQueue((prev) => prev.filter((q) => q.id !== item.id));
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {(config.thumbnails || []).length > 0 && (
              <div style={{ marginTop: 28, paddingTop: 20, borderTop: "1px solid rgba(255,255,255,0.1)" }}>
                <p className="admin-eyebrow">
                  Uploaded Thumbnails ({config.thumbnails.length}) — Edit title, category, or assign to Hero
                </p>
                <div className="studio-queue-grid">
                  {config.thumbnails.slice().reverse().map((thumb) => (
                    <div key={thumb.id || thumb.filename} className="studio-queue-card">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={normalizeLocalMediaSrc(thumb.src)} alt={thumb.title} loading="lazy" />
                      <div className="studio-queue-body">
                        <input
                          type="text"
                          className="admin-input"
                          value={thumb.title}
                          aria-label="Edit thumbnail title"
                          onChange={(e) =>
                            updateUploadedThumbnail(thumb.filename, { title: e.target.value })
                          }
                        />
                        <select
                          className="admin-select"
                          value={thumb.category}
                          aria-label="Edit thumbnail category"
                          onChange={(e) =>
                            updateUploadedThumbnail(thumb.filename, { category: e.target.value })
                          }
                        >
                          {CATEGORIES.map((c) => (
                            <option key={c.value} value={c.value}>
                              {c.label}
                            </option>
                          ))}
                        </select>
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                          <button
                            type="button"
                            className="studio-pill"
                            onClick={() => assignSrcToSlot("heroShowcase", thumb.src, thumb.title)}
                          >
                            Set as Hero
                          </button>
                          <button
                            type="button"
                            className="studio-pill"
                            onClick={() =>
                              assignSrcToSlot("flyThroughArtwork", thumb.src, thumb.title)
                            }
                          >
                            Set reveal artwork
                          </button>
                          <button
                            type="button"
                            className="studio-pill"
                            style={{ color: "#fca5a5", borderColor: "rgba(239,68,68,0.4)" }}
                            onClick={() => removeUploadedThumbnail(thumb.filename)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
