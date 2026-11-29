"use client";

import Image from "@/components/PortfolioImage";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import CelestialScene3D from "@/components/CelestialScene3D";
import { mapLocations } from "@/lib/portfolio-map";

const fallbackCoordinates = [[24, 34], [58, 26], [76, 48], [40, 68]];
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export default function PortfolioMap({ portrait, aboutCopy }) {
  const stage = useRef(null);
  const compass = useRef(null);
  const pins = useRef([]);
  const controls = useRef(null);
  const [activeId, setActiveId] = useState(mapLocations[0].id);
  const active = mapLocations.find((place) => place.id === activeId) || mapLocations[0];
  const previewSrc = activeId === "about" && portrait?.src ? portrait.src : active.previewSrc;

  const updateProjectedPins = useCallback((points, heading) => {
    const surface = stage.current;
    if (!surface) return;
    const width = surface.clientWidth;
    const height = surface.clientHeight;
    if (!width || !height) return;

    if (compass.current) {
      compass.current.style.transform = `rotate(${heading}rad)`;
    }
    points.forEach(([x, y], index) => {
      const pin = pins.current[index];
      if (!pin) return;
      pin.style.left = `${clamp(x, 42, width - 42)}px`;
      pin.style.top = `${clamp(y, 50, height - 30)}px`;
    });
  }, []);

  useEffect(() => {
    const surface = stage.current;
    if (!surface) return;

    let dragged = null;

    function down(event) {
      if (event.button !== 0 || dragged || event.target.closest("button")) return;
      dragged = { pointer: event.pointerId, x: event.clientX, y: event.clientY };
      surface.setPointerCapture(event.pointerId);
      surface.dataset.dragging = "true";
    }

    function move(event) {
      if (dragged?.pointer !== event.pointerId) return;
      const dx = event.clientX - dragged.x;
      const dy = event.clientY - dragged.y;
      dragged.x = event.clientX;
      dragged.y = event.clientY;
      controls.current?.rotateBy(-dx / 210, dy / 320);
    }

    function up(event) {
      if (dragged?.pointer !== event.pointerId) return;
      dragged = null;
      delete surface.dataset.dragging;
    }

    function keydown(event) {
      if (event.target !== surface || event.altKey || event.ctrlKey || event.metaKey) return;
      const yawStep = { ArrowLeft: -0.14, ArrowRight: 0.14, ArrowUp: 0, ArrowDown: 0 }[event.key];
      if (yawStep !== undefined) {
        event.preventDefault();
        const pitchStep = event.key === "ArrowUp" ? 0.05 : event.key === "ArrowDown" ? -0.05 : 0;
        controls.current?.rotateBy(yawStep, pitchStep);
      } else if (event.key === "Home") {
        event.preventDefault();
        controls.current?.reset();
      }
    }

    surface.dataset.interactive = "true";
    surface.addEventListener("pointerdown", down);
    surface.addEventListener("pointermove", move);
    surface.addEventListener("lostpointercapture", up);
    surface.addEventListener("pointerup", up);
    surface.addEventListener("keydown", keydown);

    return () => {
      surface.removeEventListener("pointerdown", down);
      surface.removeEventListener("pointermove", move);
      surface.removeEventListener("lostpointercapture", up);
      surface.removeEventListener("pointerup", up);
      surface.removeEventListener("keydown", keydown);
      delete surface.dataset.interactive;
      delete surface.dataset.dragging;
    };
  }, []);

  function select(place) {
    setActiveId(place.id);
    controls.current?.focusLocation?.(place.id);
  }

  return (
    <div className="atlas-map" id="map" tabIndex={-1}>
      <div className="atlas-map-header">
        <span>
          <i aria-hidden="true" /> Portfolio realm
          <span className="anime-map-hud-tag">3D · Orbit</span>
        </span>
        <div className="atlas-map-tools" aria-label="Map controls">
          <button type="button" onClick={() => controls.current?.zoom(-0.14)} aria-label="Zoom out" title="Zoom out">−</button>
          <button type="button" onClick={() => controls.current?.zoom(0.14)} aria-label="Zoom in" title="Zoom in">+</button>
          <button type="button" onClick={() => controls.current?.reset()} aria-label="Reset map view" title="Reset map view">↺</button>
        </div>
      </div>
      <div ref={stage} className="atlas-map-stage" tabIndex={0} role="group" aria-label="Interactive 3D anime sanctuary map" aria-describedby="map-help">
        <CelestialScene3D
          activeId={activeId}
          stageRef={stage}
          controlsRef={controls}
          onPositionsUpdate={updateProjectedPins}
        />
        <div className="atlas-map-compass" aria-hidden="true"><span>N</span><i ref={compass} /></div>
        {mapLocations.map((place, index) => (
          <button
            key={place.id}
            type="button"
            ref={(element) => { pins.current[index] = element; }}
            className="atlas-map-pin"
            aria-pressed={activeId === place.id}
            onClick={() => select(place)}
            style={{ "--pin": place.color, left: `${fallbackCoordinates[index][0]}%`, top: `${fallbackCoordinates[index][1]}%` }}
          >
            <span>{place.label}</span><i aria-hidden="true" />
          </button>
        ))}
        <span className="atlas-map-help" id="map-help">
          <span className="atlas-map-help-pointer">Drag or use arrow keys to orbit 3D realm</span>
          <span className="atlas-map-help-touch">Drag to orbit · Tap a beacon</span>
        </span>
      </div>
      <div className="atlas-map-destination" style={{ "--pin": active.color }}>
        <div className="atlas-map-preview" aria-hidden="true">
          {previewSrc ? (
            <Image
              src={previewSrc}
              fill
              alt=""
              sizes="100px"
              quality={72}
              style={{
                objectFit: "cover",
                objectPosition: activeId === "about" ? "50% 24%" : "50% 50%",
              }}
              unoptimized={activeId === "about" ? portrait?.unoptimized : false}
            />
          ) : (
            <span className="atlas-map-preview-symbol">{activeId === "projects" ? "{ }" : activeId === "visuals" ? "▧" : "◉"}</span>
          )}
        </div>
        <div className="atlas-map-destination-copy" aria-live="polite" aria-atomic="true">
          <strong>{active.title}</strong>
          <p>{activeId === "about" && aboutCopy ? aboutCopy : active.description}</p>
        </div>
        <Link className="atlas-button atlas-button-small" href={active.href}>{active.action}</Link>
      </div>
    </div>
  );
}
