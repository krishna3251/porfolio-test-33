"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { mapLocations } from "@/lib/portfolio-map";
import { drawTerrain, initialCamera, makeTerrain } from "@/lib/portfolio-terrain";

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const BASE_YAW = -0.38;
const BASE_PITCH = 0.44;
const BASE_ZOOM = 1.0;
const MIN_ZOOM = 0.78;
const MAX_ZOOM = 1.42;

const ARTWORK_MAP = {
  visuals: "/images/genshin%20cinematic.png",
  projects: "/images/wuwa%20cyberpunk%201.png",
  lab: "/images/bots/rukiya.png",
  about: "/hero_krishna_vertical.jpg",
};

function createGlowTexture() {
  const size = 64;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.28, "rgba(255,245,220,0.75)");
  grad.addColorStop(0.65, "rgba(180,155,255,0.18)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export default function CelestialScene3D({
  activeId,
  stageRef,
  controlsRef,
  onPositionsUpdate,
}) {
  const canvasRef = useRef(null);
  const activeIdRef = useRef(activeId);
  const onPositionsRef = useRef(onPositionsUpdate);

  useEffect(() => {
    activeIdRef.current = activeId;
    controlsRef.current?.focusLocation?.(activeId);
  }, [activeId, controlsRef]);

  useEffect(() => {
    onPositionsRef.current = onPositionsUpdate;
  }, [onPositionsUpdate]);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    // Attempt WebGLRenderer creation; fall back to 2D canvas terrain if unavailable.
    let renderer = null;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      renderer = null;
    }

    if (!renderer) {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const terrain = makeTerrain();
      const pos = { ...initialCamera };
      const target = { ...initialCamera };
      let width = 0;
      let height = 0;
      let raf = 0;

      const draw2D = () => {
        raf = 0;
        if (!width || !height) return;
        for (const k of ["yaw", "tilt", "zoom"]) {
          pos[k] += (target[k] - pos[k]) * 0.2;
        }
        const pts = drawTerrain(ctx, terrain, pos, width, height, activeIdRef.current);
        const heading = Math.atan2(Math.sin(pos.yaw), Math.cos(pos.yaw) * pos.tilt);
        onPositionsRef.current?.(pts, heading);
      };

      const resize2D = () => {
        width = stage.clientWidth;
        height = stage.clientHeight;
        const dpr = Math.min(window.devicePixelRatio || 1, 1.6);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (!raf) raf = requestAnimationFrame(draw2D);
      };

      controlsRef.current = {
        zoom(delta) {
          target.zoom = clamp(target.zoom + delta, 0.86, 1.3);
          if (!raf) raf = requestAnimationFrame(draw2D);
        },
        reset() {
          Object.assign(target, initialCamera);
          if (!raf) raf = requestAnimationFrame(draw2D);
        },
        rotateBy(dYaw, dTilt) {
          target.yaw = clamp(target.yaw + dYaw, initialCamera.yaw - 0.62, initialCamera.yaw + 0.62);
          target.tilt = clamp(target.tilt - dTilt * 0.5, 0.43, 0.69);
          if (!raf) raf = requestAnimationFrame(draw2D);
        },
        focusLocation() {
          if (!raf) raf = requestAnimationFrame(draw2D);
        },
      };

      const obs = new ResizeObserver(resize2D);
      obs.observe(stage);
      resize2D();
      return () => {
        obs.disconnect();
        cancelAnimationFrame(raf);
        controlsRef.current = null;
      };
    }

    // --- Three.js 3D Anime Celestial Sanctuary Setup ---
    const disposables = {
      geometries: [],
      materials: [],
      textures: [],
    };
    const trackGeo = (g) => {
      disposables.geometries.push(g);
      return g;
    };
    const trackMat = (m) => {
      disposables.materials.push(m);
      return m;
    };
    const trackTex = (t) => {
      if (t) disposables.textures.push(t);
      return t;
    };

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1.6, 0.1, 60);

    // Lighting: twilight indigo ambient + warm gold key + frost cyan rim
    const ambientLight = new THREE.AmbientLight("#b9b0ff", 1.1);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight("#f7d58b", 2.2);
    keyLight.position.set(3.4, 5.2, 4.0);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight("#67e8f9", 1.5);
    rimLight.position.set(-4.2, 2.5, -3.5);
    scene.add(rimLight);

    const coreLight = new THREE.PointLight("#a78bfa", 2.4, 9);
    coreLight.position.set(0, 0.9, 0);
    scene.add(coreLight);

    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // 1. Floating Sanctuary Pedestal & Low-Poly Astral Islands
    const pedestalGeo = trackGeo(new THREE.CylinderGeometry(1.05, 0.56, 0.26, 8));
    const pedestalMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#1b163a",
        emissive: "#281b5e",
        emissiveIntensity: 0.45,
        roughness: 0.35,
        metalness: 0.55,
        flatShading: true,
      })
    );
    const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
    pedestal.position.y = -0.35;
    worldGroup.add(pedestal);

    const pedestalEdgeGeo = trackGeo(new THREE.EdgesGeometry(pedestalGeo));
    const goldLineMat = trackMat(
      new THREE.LineBasicMaterial({ color: "#f0c97a", transparent: true, opacity: 0.72 })
    );
    const pedestalEdges = new THREE.LineSegments(pedestalEdgeGeo, goldLineMat);
    pedestal.add(pedestalEdges);

    // Inner Crystalline Core
    const coreGroup = new THREE.Group();
    coreGroup.position.set(0, 0.18, 0);
    worldGroup.add(coreGroup);

    const crystalGeo = trackGeo(new THREE.OctahedronGeometry(0.34, 0));
    const crystalMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#8b5cf6",
        emissive: "#6d28d9",
        emissiveIntensity: 0.85,
        roughness: 0.18,
        metalness: 0.72,
        flatShading: true,
      })
    );
    const crystalMesh = new THREE.Mesh(crystalGeo, crystalMat);
    crystalMesh.scale.set(0.85, 1.32, 0.85);
    coreGroup.add(crystalMesh);

    const crystalWireGeo = trackGeo(new THREE.EdgesGeometry(crystalGeo));
    const crystalWire = new THREE.LineSegments(crystalWireGeo, goldLineMat);
    crystalMesh.add(crystalWire);

    // 2. Multi-Ring Celestial Astrolabe / Anime Summoning Rings
    const ringConfigs = [
      { radius: 0.92, tube: 0.012, color: "#f0c97a", tiltX: 1.24, tiltZ: 0.28, speed: 0.34 },
      { radius: 1.24, tube: 0.01, color: "#a78bfa", tiltX: -1.12, tiltZ: -0.45, speed: -0.24 },
      { radius: 1.58, tube: 0.008, color: "#67e8f9", tiltX: 1.48, tiltZ: 0.12, speed: 0.16 },
    ];
    const astrolabeRings = ringConfigs.map((cfg) => {
      const geo = trackGeo(new THREE.TorusGeometry(cfg.radius, cfg.tube, 10, 72));
      const mat = trackMat(
        new THREE.MeshBasicMaterial({
          color: cfg.color,
          transparent: true,
          opacity: 0.78,
        })
      );
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.set(cfg.tiltX, 0, cfg.tiltZ);
      mesh.userData.speed = cfg.speed;
      coreGroup.add(mesh);
      return mesh;
    });

    // Ground summoning halo circle
    const haloGeo = trackGeo(new THREE.RingGeometry(1.75, 1.79, 64));
    const haloMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: "#a78bfa",
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.34,
      })
    );
    const haloRing = new THREE.Mesh(haloGeo, haloMat);
    haloRing.rotation.x = -Math.PI / 2;
    haloRing.position.y = -0.42;
    worldGroup.add(haloRing);

    // Orbiting Low-Poly Astral Island Shards
    const shardGeo = trackGeo(new THREE.OctahedronGeometry(0.16, 0));
    const shardMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: "#2b235a",
        emissive: "#4c1d95",
        emissiveIntensity: 0.45,
        roughness: 0.3,
        metalness: 0.65,
        flatShading: true,
      })
    );
    const shardEdgeGeo = trackGeo(new THREE.EdgesGeometry(shardGeo));
    const shardEdgeMat = trackMat(
      new THREE.LineBasicMaterial({ color: "#67e8f9", transparent: true, opacity: 0.55 })
    );

    const shards = [
      { pos: [-1.45, 0.25, -0.75], scale: [1.1, 1.6, 0.9], phase: 0.4 },
      { pos: [1.55, 0.12, -0.55], scale: [0.9, 1.4, 1.1], phase: 1.7 },
      { pos: [-1.1, -0.15, 1.25], scale: [1.2, 1.0, 0.8], phase: 3.1 },
      { pos: [1.2, 0.38, 1.05], scale: [0.85, 1.7, 0.85], phase: 4.4 },
      { pos: [0.1, -0.25, -1.65], scale: [1.3, 1.2, 1.0], phase: 5.5 },
    ].map((cfg) => {
      const mesh = new THREE.Mesh(shardGeo, shardMat);
      mesh.position.set(...cfg.pos);
      mesh.scale.set(...cfg.scale);
      mesh.userData.baseY = cfg.pos[1];
      mesh.userData.phase = cfg.phase;
      mesh.add(new THREE.LineSegments(shardEdgeGeo, shardEdgeMat));
      worldGroup.add(mesh);
      return mesh;
    });

    // 3. Floating 3D Holographic Artwork Showcase Plate
    const textureLoader = new THREE.TextureLoader();
    const loadedArtworkTextures = {};
    let currentPlateTargetOpacity = 0.96;

    const plateGroup = new THREE.Group();
    plateGroup.position.set(0, 1.02, 0);
    worldGroup.add(plateGroup);

    const plateGeo = trackGeo(new THREE.PlaneGeometry(1.36, 0.76));
    const plateMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: "#ffffff",
        transparent: true,
        opacity: 0.96,
        side: THREE.DoubleSide,
      })
    );
    const plateMesh = new THREE.Mesh(plateGeo, plateMat);
    plateGroup.add(plateMesh);

    const plateBorderGeo = trackGeo(new THREE.EdgesGeometry(plateGeo));
    const plateBorderMat = trackMat(
      new THREE.LineBasicMaterial({ color: "#f0c97a", transparent: true, opacity: 0.92 })
    );
    const plateBorder = new THREE.LineSegments(plateBorderGeo, plateBorderMat);
    plateBorder.scale.set(1.03, 1.05, 1);
    plateGroup.add(plateBorder);

    const applyArtworkTexture = (id) => {
      const url = ARTWORK_MAP[id] || ARTWORK_MAP.visuals;
      if (loadedArtworkTextures[url]) {
        plateMat.map = loadedArtworkTextures[url];
        plateMat.needsUpdate = true;
        return;
      }
      textureLoader.load(
        url,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          trackTex(tex);
          loadedArtworkTextures[url] = tex;
          if (ARTWORK_MAP[activeIdRef.current] === url || !plateMat.map) {
            plateMat.map = tex;
            plateMat.needsUpdate = true;
          }
        },
        undefined,
        () => {}
      );
    };
    applyArtworkTexture(activeIdRef.current);

    // 4. Four Interactive 3D Waypoint Crystal Beacons + Constellation Links
    const beaconGeo = trackGeo(new THREE.OctahedronGeometry(0.14, 0));
    const beaconEdgeGeo = trackGeo(new THREE.EdgesGeometry(beaconGeo));
    const beaconRingGeo = trackGeo(new THREE.RingGeometry(0.18, 0.22, 32));

    const beacons = mapLocations.map((loc, idx) => {
      const bx = loc.x * 2.38;
      const bz = loc.y * 2.18;
      const by = (idx % 2 === 0 ? 0.08 : -0.06);

      const group = new THREE.Group();
      group.position.set(bx, by, bz);

      const mat = trackMat(
        new THREE.MeshStandardMaterial({
          color: loc.color,
          emissive: loc.color,
          emissiveIntensity: 0.65,
          roughness: 0.2,
          metalness: 0.5,
          flatShading: true,
        })
      );
      const crystal = new THREE.Mesh(beaconGeo, mat);
      crystal.scale.set(0.82, 1.35, 0.82);
      group.add(crystal);

      const edgeMat = trackMat(
        new THREE.LineBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.65 })
      );
      crystal.add(new THREE.LineSegments(beaconEdgeGeo, edgeMat));

      const ringMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: loc.color,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.52,
        })
      );
      const ring = new THREE.Mesh(beaconRingGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = -0.22;
      group.add(ring);

      worldGroup.add(group);
      return { id: loc.id, group, crystal, ring, mat, ringMat, basePos: new THREE.Vector3(bx, by, bz) };
    });

    // Glowing constellation tube arcs connecting the 4 beacons
    const constellationLinks = [[0, 1], [1, 2], [2, 3], [3, 0]];
    constellationLinks.forEach(([aIdx, bIdx]) => {
      const a = beacons[aIdx].basePos;
      const b = beacons[bIdx].basePos;
      const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
      mid.y += 0.26;
      const curve = new THREE.CatmullRomCurve3([a, mid, b]);
      const tubeGeo = trackGeo(new THREE.TubeGeometry(curve, 24, 0.008, 6, false));
      const tubeMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: "#c4b5fd",
          transparent: true,
          opacity: 0.34,
        })
      );
      worldGroup.add(new THREE.Mesh(tubeGeo, tubeMat));
    });

    // 5. 3D Stardust & Luminous Petal Particle Field
    const starCount = 190;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const starPalette = [
      new THREE.Color("#f0c97a"),
      new THREE.Color("#a78bfa"),
      new THREE.Color("#67e8f9"),
      new THREE.Color("#f4a7c8"),
    ];
    for (let i = 0; i < starCount; i++) {
      const radius = 1.1 + Math.random() * 2.9;
      const theta = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.35) * 2.6;
      starPositions[i * 3] = Math.cos(theta) * radius;
      starPositions[i * 3 + 1] = y;
      starPositions[i * 3 + 2] = Math.sin(theta) * radius;
      const c = starPalette[i % starPalette.length];
      starColors[i * 3] = c.r;
      starColors[i * 3 + 1] = c.g;
      starColors[i * 3 + 2] = c.b;
    }

    const starGeo = trackGeo(new THREE.BufferGeometry());
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute("color", new THREE.BufferAttribute(starColors, 3));

    const glowTex = trackTex(createGlowTexture());
    const starMat = trackMat(
      new THREE.PointsMaterial({
        size: 0.11,
        map: glowTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const starField = new THREE.Points(starGeo, starMat);
    worldGroup.add(starField);

    // Camera state & controls
    const camState = { yaw: BASE_YAW, pitch: BASE_PITCH, zoom: BASE_ZOOM };
    const camTarget = { yaw: BASE_YAW, pitch: BASE_PITCH, zoom: BASE_ZOOM };
    const projVec = new THREE.Vector3();
    let audioData = null;
    let width = 0;
    let height = 0;
    let rafId = 0;
    let isVisible = true;
    let lastTime = 0;
    let simTime = 0;

    const updateCameraAndProject = () => {
      const dist = 5.45 / camState.zoom;
      const cosP = Math.cos(camState.pitch);
      camera.position.set(
        Math.sin(camState.yaw) * cosP * dist,
        Math.sin(camState.pitch) * dist + 0.32,
        Math.cos(camState.yaw) * cosP * dist
      );
      camera.lookAt(0, 0.25, 0);

      // Keep holographic showcase plate gently facing the camera
      plateGroup.lookAt(camera.position.x * 0.55, 1.02, camera.position.z * 0.55);

      if (width > 0 && height > 0) {
        const points = beacons.map((b) => {
          b.group.getWorldPosition(projVec);
          projVec.y += 0.22;
          projVec.project(camera);
          return [
            (projVec.x * 0.5 + 0.5) * width,
            (-projVec.y * 0.5 + 0.5) * height,
          ];
        });
        const heading = Math.atan2(Math.sin(camState.yaw), Math.cos(camState.yaw) * 0.65);
        onPositionsRef.current?.(points, heading);
      }
    };

    const renderFrame = (time) => {
      rafId = 0;
      if (!width || !height) return;

      const dt = lastTime ? Math.min(0.05, (time - lastTime) / 1000) : 0.016;
      lastTime = time;
      const isReduced = reducedMotion.matches;

      if (!isReduced) {
        simTime += dt;
      }

      // Smooth damped camera interpolation
      const damp = isReduced ? 1 : 1 - Math.exp(-dt * 7.5);
      for (const key of ["yaw", "pitch", "zoom"]) {
        camState[key] += (camTarget[key] - camState[key]) * damp;
      }

      // Optional audio reactivity from AudioPlayer
      let audioBoost = 0;
      const analyser = typeof window !== "undefined" ? window.portfolioAnalyser : null;
      if (analyser && !isReduced) {
        if (!audioData || audioData.length !== analyser.frequencyBinCount) {
          audioData = new Uint8Array(analyser.frequencyBinCount);
        }
        analyser.getByteFrequencyData(audioData);
        let sum = 0;
        const bins = Math.min(12, audioData.length);
        for (let i = 0; i < bins; i++) sum += audioData[i];
        audioBoost = bins ? sum / (bins * 255) : 0;
      }

      // Animate central crystal, rings, shards, plate & beacons
      crystalMesh.rotation.y = simTime * 0.65;
      crystalMesh.position.y = Math.sin(simTime * 1.9) * 0.06;
      crystalMat.emissiveIntensity = 0.8 + audioBoost * 0.9;

      astrolabeRings.forEach((ring, idx) => {
        ring.rotation.y = simTime * ring.userData.speed;
        const pulse = 1 + audioBoost * (0.04 + idx * 0.02);
        ring.scale.setScalar(pulse);
      });

      shards.forEach((s) => {
        s.position.y = s.userData.baseY + Math.sin(simTime * 1.4 + s.userData.phase) * 0.08;
        s.rotation.y = simTime * 0.3 + s.userData.phase;
      });

      plateGroup.position.y = 1.02 + Math.sin(simTime * 1.5) * 0.04;
      plateMat.opacity += (currentPlateTargetOpacity - plateMat.opacity) * 0.12;

      starField.rotation.y = simTime * 0.06;

      beacons.forEach((b, idx) => {
        const isSelected = b.id === activeIdRef.current;
        const targetScale = isSelected ? 1.38 : 0.92;
        b.crystal.scale.x += (targetScale * 0.82 - b.crystal.scale.x) * 0.14;
        b.crystal.scale.y += (targetScale * 1.35 - b.crystal.scale.y) * 0.14;
        b.crystal.scale.z += (targetScale * 0.82 - b.crystal.scale.z) * 0.14;
        b.crystal.rotation.y = simTime * (isSelected ? 1.5 : 0.7) + idx;
        b.group.position.y = b.basePos.y + Math.sin(simTime * 2.1 + idx * 1.2) * (isSelected ? 0.07 : 0.035);
        b.mat.emissiveIntensity = isSelected ? 1.25 + audioBoost * 0.8 : 0.45;
        b.ringMat.opacity = isSelected ? 0.85 : 0.3;
        b.ring.scale.setScalar(isSelected ? 1.25 + Math.sin(simTime * 3) * 0.08 : 0.9);
      });

      updateCameraAndProject();
      renderer.render(scene, camera);

      if (!isReduced && isVisible && !document.hidden) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const scheduleRender = () => {
      if (!rafId && isVisible && !document.hidden) {
        lastTime = 0;
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const resize = () => {
      width = stage.clientWidth;
      height = stage.clientHeight;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      if (reducedMotion.matches) {
        renderFrame(performance.now());
      } else {
        scheduleRender();
      }
    };

    controlsRef.current = {
      zoom(delta) {
        camTarget.zoom = clamp(camTarget.zoom + delta, MIN_ZOOM, MAX_ZOOM);
        if (reducedMotion.matches) renderFrame(performance.now());
        else scheduleRender();
      },
      reset() {
        camTarget.yaw = BASE_YAW;
        camTarget.pitch = BASE_PITCH;
        camTarget.zoom = BASE_ZOOM;
        if (reducedMotion.matches) renderFrame(performance.now());
        else scheduleRender();
      },
      rotateBy(dYaw, dTilt) {
        camTarget.yaw = clamp(camTarget.yaw + dYaw, BASE_YAW - 0.95, BASE_YAW + 0.95);
        camTarget.pitch = clamp(camTarget.pitch + dTilt, 0.22, 0.78);
        if (reducedMotion.matches) renderFrame(performance.now());
        else scheduleRender();
      },
      focusLocation(id) {
        applyArtworkTexture(id);
        const loc = mapLocations.find((item) => item.id === id);
        if (loc) {
          camTarget.yaw = clamp(BASE_YAW + loc.x * 0.24, BASE_YAW - 0.95, BASE_YAW + 0.95);
        }
        if (reducedMotion.matches) renderFrame(performance.now());
        else scheduleRender();
      },
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(stage);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible) scheduleRender();
        else {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(stage);

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else {
        scheduleRender();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    resize();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      controlsRef.current = null;
      disposables.geometries.forEach((g) => g.dispose());
      disposables.materials.forEach((m) => m.dispose());
      disposables.textures.forEach((t) => t.dispose());
      renderer.dispose();
    };
  }, [controlsRef, stageRef]);

  return <canvas ref={canvasRef} aria-hidden="true" />;
}
