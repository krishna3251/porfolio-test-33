"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getImageProps } from "next/image";
import * as THREE from "three";
import { getThumbnailArchiveHref, getThumbnailGameName, getThumbnailViewerHref } from "@/lib/thumbnails";
import { artworkIndex, frameSize, panelPose, PANEL_WIDTH } from "@/lib/gallery-placement.mjs";
import styles from "./ArchiveCorridor3D.module.css";

// Bake the recessed lights, fluted wall and frame shadows once, rather
// than allocating shadow maps or a second renderer for every picture.
function wallTexture() {
  const surface = document.createElement("canvas");
  surface.width = 1024;
  surface.height = 1024;
  const ctx = surface.getContext("2d");
  const light = ctx.createLinearGradient(0, 0, 0, 1024);
  light.addColorStop(0, "#091017");
  light.addColorStop(.2, "#1e2a34");
  light.addColorStop(.5, "#30414e");
  light.addColorStop(.88, "#19232c");
  light.addColorStop(1, "#080d12");
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, 1024, 1024);
  for (let x = 0; x < 1024; x += 8) {
    ctx.fillStyle = "#05091242";
    ctx.fillRect(x, 0, 3, 1024);
    ctx.fillStyle = "#dae9fa12";
    ctx.fillRect(x + 3, 0, 1, 1024);
  }
  for (const x of [176, 512, 848]) {
    const lamp = ctx.createRadialGradient(x, 210, 0, x, 235, 220);
    lamp.addColorStop(0, "#ffe1ab9e");
    lamp.addColorStop(.4, "#ffdfaf31");
    lamp.addColorStop(1, "#ffdb9900");
    ctx.fillStyle = lamp;
    ctx.fillRect(0, 0, 1024, 1024);
  }
  ctx.shadowBlur = 33;
  ctx.shadowColor = "#000";
  ctx.fillStyle = "#05080c";
  ctx.fillRect(61, 311, 902, 661);
  const map = new THREE.CanvasTexture(surface);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

function mirrorTexture(image) {
  const surface = document.createElement("canvas");
  surface.width = 256;
  surface.height = Math.round(surface.width * image.height / image.width);
  const ctx = surface.getContext("2d");
  ctx.translate(0, surface.height);
  ctx.scale(1, -1);
  ctx.filter = "blur(3px)";
  ctx.drawImage(image, 0, 0, surface.width, surface.height);
  ctx.filter = "none";
  ctx.globalCompositeOperation = "destination-in";
  const fade = ctx.createLinearGradient(0, surface.height, 0, 0);
  fade.addColorStop(0, "#ffffffba");
  fade.addColorStop(.48, "#ffffff00");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, surface.width, surface.height);
  const texture = new THREE.CanvasTexture(surface);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createExhibition(canvas, items, start, onChange, onOpen, onFailure, onStatus) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, .1, 50);
  const wall = wallTexture();
  const plane = new THREE.PlaneGeometry();
  const box = new THREE.BoxGeometry();
  const materials = new Set();

  function surface(parent, material, width, height, depth, y, z) {
    const mat = new THREE.MeshBasicMaterial(material);
    materials.add(mat);
    const mesh = new THREE.Mesh(depth ? box : plane, mat);
    mesh.scale.set(width, height, depth || 1);
    mesh.position.set(0, y, z);
    parent.add(mesh);
    return mesh;
  }

  // Five reusable bays keep GPU memory bounded even in the full archive.
  const bays = [0, -1, 1, -2, 2].map(offset => {
    const group = new THREE.Group();
    scene.add(group);
    surface(group, { map: wall }, PANEL_WIDTH, 5.7, 0, .77, 0);
    surface(group, { color: 0x0a0e13 }, PANEL_WIDTH, .16, .1, 2.5, .04);
    surface(group, { color: 0xffeac9 }, PANEL_WIDTH * .9, .025, .02, 2.44, .1);
    surface(group, { color: 0x746a59 }, PANEL_WIDTH, .018, 0, -2.05, .04);
    surface(group, { color: 0x080b0f }, 6.58, 3.78, .14, 0, .1);
    surface(group, { color: 0xb0a492 }, 6.45, 3.65, .01, 0, .175);
    surface(group, { color: 0x101216 }, 6.42, 3.62, .01, 0, .186);
    const art = surface(group, {}, 6.4, 3.6, 0, 0, .2);
    const mirror = surface(group, { transparent: true, depthWrite: false }, 6.4, 3.6, 0, -4.16, .2);
    return { group, art, mirror, offset };
  });

  const textures = new Map();
  let status;
  let value = start;
  let target = start;
  let drag = null;
  let visible = true;
  let closed = false;
  let frame = 0;
  let previousTime = 0;
  let aimX = 0;
  let aimY = 0;
  const pointer = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();

  function wake() {
    if (!frame && visible && !closed) frame = requestAnimationFrame(draw);
  }

  function loadArtwork(index) {
    if (textures.has(index)) return textures.get(index);
    const item = items[index];
    const entry = { image: new Image() };
    textures.set(index, entry);
    const image = entry.image;
    image.crossOrigin = "anonymous";
    image.decoding = "async";
    image.onload = () => {
      if (closed || textures.get(index) !== entry) return;
      entry.art = new THREE.Texture(image);
      entry.art.colorSpace = THREE.SRGBColorSpace;
      entry.art.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      entry.art.needsUpdate = true;
      entry.mirror = mirrorTexture(image);
      entry.size = frameSize(image.width / image.height);
      wake();
    };
    const original = item.image.src;
    // Use the same optimized images as the grid. Retry the original once.
    const preview = original.startsWith("/") ? getImageProps({
      src: original, width: 540, height: 304, alt: "", quality: 75,
    }).props.src : original;
    let retry = preview !== original;
    image.onerror = () => {
      if (retry) {
        retry = false;
        image.src = original;
      } else {
        entry.failed = true;
        wake();
      }
    };
    image.src = preview;
    return entry;
  }

  function release(entry) {
    entry.image.onload = entry.image.onerror = null;
    entry.image.removeAttribute("src");
    entry.art?.dispose();
    entry.mirror?.dispose();
  }

  function draw(time) {
    frame = 0;
    const dt = previousTime ? Math.min(.06, (time - previousTime) / 1000) : .016;
    previousTime = time;
    const goal = drag?.position ?? target;
    value = THREE.MathUtils.damp(value, goal, drag ? 25 : 9, dt);
    if (Math.abs(goal - value) < .001) value = goal;
    pointer.x = THREE.MathUtils.damp(pointer.x, aimX, 6, dt);
    pointer.y = THREE.MathUtils.damp(pointer.y, aimY, 6, dt);
    camera.position.set(pointer.x * .49, -.26 + pointer.y * .2, 10 + Math.min(1, Math.abs(goal - value)) * .9);
    camera.lookAt(0, -.26, 0);

    const needed = new Set();
    for (const { group, art, mirror, offset } of bays) {
      const slot = Math.round(value) + offset;
      const distance = slot - value;
      group.visible = Math.abs(distance) < 1.65;
      if (!group.visible) continue;
      const { x, z, angle } = panelPose(distance);
      group.position.set(x, 0, z);
      group.rotation.y = angle;
      const index = artworkIndex(slot, items.length);
      art.userData.index = index;
      if (items.length === 1 && offset !== 0) {
        art.visible = mirror.visible = false;
        continue;
      }
      needed.add(index);
      const entry = loadArtwork(index);
      if (!offset) {
        const message = entry.failed ? "Artwork unavailable" : entry.art ? "" : "Loading artwork…";
        if (message !== status) {
          status = message;
          onStatus(message);
        }
      }
      art.visible = mirror.visible = Boolean(entry.art);
      if (!entry.art) continue;
      const shade = 1 - Math.min(Math.abs(distance), 1) * .68;
      art.material.color.setScalar(shade);
      art.material.map = entry.art;
      mirror.material.map = entry.mirror;
      mirror.material.opacity = .34 * shade;
      art.scale.set(entry.size.width, entry.size.height, 1);
      mirror.scale.copy(art.scale);
    }
    for (const [index, entry] of textures) {
      if (!needed.has(index)) {
        release(entry);
        textures.delete(index);
      }
    }
    renderer.render(scene, camera);
    if (value !== goal || Math.abs(pointer.x - aimX) + Math.abs(pointer.y - aimY) > .001) wake();
  }

  function move(delta) {
    if (items.length < 2) return;
    target += delta;
    // Home and End must not request every artwork between distant positions.
    if (Math.abs(target - value) > 3) value = target;
    onChange(artworkIndex(target, items.length));
    wake();
  }

  function hit(event) {
    const rect = canvas.getBoundingClientRect();
    const point = new THREE.Vector2(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((event.clientY - rect.top) / rect.height) * 2
    );
    raycaster.setFromCamera(point, camera);
    const surfaces = bays.filter(bay => bay.group.visible && bay.art.visible).map(bay => bay.art);
    return raycaster.intersectObjects(surfaces, false)[0]?.object.userData.index;
  }

  function down(event) {
    if (event.button !== 0 || !event.isPrimary) return;
    canvas.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, x: event.clientX, start: value, position: value, moved: false };
  }
  function point(event) {
    if (!event.isPrimary) return;
    if (drag) {
      const dx = drag.x - event.clientX;
      if (Math.abs(dx) > 5) drag.moved = true;
      if (items.length > 1) drag.position = drag.start + dx / (canvas.clientWidth * .45);
      canvas.style.cursor = "grabbing";
    } else {
      const rect = canvas.getBoundingClientRect();
      aimX = 2 * (event.clientX - rect.left) / rect.width - 1;
      aimY = 1 - 2 * (event.clientY - rect.top) / rect.height;
      canvas.style.cursor = hit(event) === undefined ? "grab" : "pointer";
    }
    wake();
  }
  function up(event) {
    if (drag?.id !== event.pointerId) return;
    const { moved, start, position } = drag;
    drag = null;
    canvas.style.cursor = "grab";
    if (moved) {
      const delta = position - start;
      if (Math.abs(delta) > .1) move(Math.round(start) + (Math.round(delta) || Math.sign(delta)) - target);
    } else {
      const index = hit(event);
      if (index !== undefined) onOpen(index);
    }
    wake();
  }
  function cancel() { drag = null; wake(); }
  function leave() { aimX = aimY = 0; wake(); }
  let wheelAt = -Infinity;
  let wheelDistance = 0;
  function wheel(event) {
    if (event.ctrlKey || event.metaKey || items.length < 2) return;
    const sideways = Math.abs(event.deltaX) > Math.abs(event.deltaY);
    // Keep ordinary page scrolling until the visitor focuses the stage.
    if (!sideways && document.activeElement !== canvas) return;
    event.preventDefault();
    if (event.timeStamp - wheelAt < 330) return;
    wheelDistance += (sideways ? event.deltaX : event.deltaY) * (event.deltaMode ? 32 : 1);
    if (Math.abs(wheelDistance) < 30) return;
    move(Math.sign(wheelDistance));
    wheelAt = event.timeStamp;
    wheelDistance = 0;
  }

  const events = { pointerdown: down, pointermove: point, pointerup: up, pointerleave: leave, pointercancel: cancel, lostpointercapture: cancel, wheel, webglcontextlost: onFailure };
  for (const [type, fn] of Object.entries(events)) canvas.addEventListener(type, fn, { passive: false });

  const resize = new ResizeObserver(() => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.fov = 2 * THREE.MathUtils.radToDeg(Math.atan(Math.max(5.5, 11.4 / camera.aspect) / 20));
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.65));
    renderer.setSize(width, height, false);
    wake();
  });
  resize.observe(canvas);
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
    else { cancelAnimationFrame(frame); frame = 0; }
  });
  intersection.observe(canvas);

  return {
    move,
    dispose() {
      closed = true;
      resize.disconnect();
      intersection.disconnect();
      cancelAnimationFrame(frame);
      for (const [type, fn] of Object.entries(events)) canvas.removeEventListener(type, fn);
      textures.forEach(release);
      materials.forEach(material => material.dispose());
      plane.dispose();
      box.dispose();
      wall.dispose();
      renderer.dispose();
    },
  };
}

function Arrow({ reverse }) {
  return (
    <svg aria-hidden="true" width="26" height="18" viewBox="0 0 26 18" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path transform={reverse ? "rotate(180 13 9)" : undefined} d="M1 9h23m-8-8 8 8-8 8" />
    </svg>
  );
}

export default function ArchiveCorridor3D({ items, activeCategory = "ALL", initialIndex = 0, onExit }) {
  const router = useRouter();
  const canvas = useRef(null);
  const exhibition = useRef(null);
  const start = items[initialIndex] ? initialIndex : 0;
  const position = useRef(start);
  const [selected, setSelected] = useState(start);
  const [failed, setFailed] = useState(false);
  const [status, setStatus] = useState("");
  const current = items[selected] || items[0];

  useEffect(() => {
    if (failed || !items.length) return;
    let failureFrame;
    function fail() {
      cancelAnimationFrame(failureFrame);
      failureFrame = requestAnimationFrame(() => setFailed(true));
    }
    try {
      exhibition.current = createExhibition(canvas.current, items, position.current, index => {
        position.current = index;
        setSelected(index);
        window.history.replaceState(null, "", getThumbnailArchiveHref(activeCategory, true, index) + "#gallery");
      }, index => router.push(getThumbnailViewerHref(items[index].filename, activeCategory, true)), fail, setStatus);
    } catch {
      fail();
    }
    return () => {
      cancelAnimationFrame(failureFrame);
      exhibition.current?.dispose();
      exhibition.current = null;
    };
  }, [activeCategory, items, failed, router]);

  // Keyboard entry from the view switch keeps Tab and wheel behavior native
  // everywhere else on the page.
  useEffect(() => {
    const surface = canvas.current;
    const switchButton = document.querySelector(".gallery-view-switch");
    if (document.activeElement === switchButton) surface?.focus({ preventScroll: true });
    function browse(event) {
      if (event.target !== document.body || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      surface?.focus({ preventScroll: true });
      exhibition.current?.move(event.key === "ArrowLeft" ? -1 : 1);
      event.preventDefault();
    }
    if (!failed) window.addEventListener("keydown", browse);
    return () => window.removeEventListener("keydown", browse);
  }, [failed]);

  if (!current) return null;
  const href = getThumbnailViewerHref(current.filename, activeCategory, true);
  function keyDown(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    switch (event.key) {
      case "ArrowLeft": exhibition.current?.move(-1); break;
      case "ArrowRight": exhibition.current?.move(1); break;
      case "Home": exhibition.current?.move(-selected); break;
      case "End": exhibition.current?.move(items.length - selected - 1); break;
      case "Escape": onExit?.(); break;
      case "Enter":
        if (event.target !== canvas.current) return;
        router.push(href);
        break;
      default: return;
    }
    event.preventDefault();
  }

  return (
    <section className={styles.gallery} aria-label="3D gallery" onKeyDown={keyDown}>
      {failed ? (
        <div className={styles.fallback}>
          <p role="status">The 3D preview couldn’t load.</p>
          {onExit && <button type="button" onClick={onExit}>Browse the grid</button>}
        </div>
      ) : (
        <div className={styles.stage} data-lenis-prevent="">
          {status && <span className={styles.status} role="status">{status}</span>}
          <canvas ref={canvas} className={styles.canvas} tabIndex={0}
            aria-label="3D exhibition. Drag to turn or use the left and right arrows. Press Enter to open an artwork." />
        </div>
      )}
      <div className={styles.caption}>
        <span className={styles.count}>
          <strong>{String(selected + 1).padStart(2, "0")}</strong> / {String(items.length).padStart(2, "0")}
        </span>
        <div className={styles.label} aria-live="polite" aria-atomic="true">
          <span>{getThumbnailGameName(current.label)}</span>
          <h2><Link href={href}>{current.title}</Link></h2>
        </div>
        <div className={styles.actions}>
          {!failed && items.length > 1 && <>
            <button type="button" aria-label="Previous artwork" onClick={() => exhibition.current?.move(-1)}><Arrow reverse /></button>
            <button type="button" aria-label="Next artwork" onClick={() => exhibition.current?.move(1)}><Arrow /></button>
          </>}
          <Link className={styles.open} href={href}>Open artwork<span className="link-arrow" aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  );
}
