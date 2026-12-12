"use client";

import { useState } from "react";
import Image from "@/components/PortfolioImage";
import { portfolioImage } from "@/lib/portfolio-media";
import { projects } from "@/lib/projects";
import styles from "./ProjectDemo.module.css";

function Moderation() {
  const [seconds, setSeconds] = useState(10);
  const [current, setCurrent] = useState(0);
  const [cancelled, setCancelled] = useState(false);
  const pending = !cancelled && seconds !== current;
  return (
    <>
      <label>Slow mode in #general
        <select value={seconds} onChange={event => {
          setSeconds(Number(event.target.value));
          setCancelled(false);
        }}>
          {[0, 5, 10, 30, 60].map(time =>
            <option key={time} value={time}>{time ? time + " seconds" : "Off"}</option>)}
        </select>
      </label>
      <div role="status">
        {pending ? (seconds ? "Allow one message every " + seconds + " seconds?" : "Turn off slow mode?") :
          (cancelled ? "Cancelled. " : "") + (current ? "Slow mode is set to " + current + " seconds." : "Slow mode is off.")}
      </div>
      <div className="demo-controls">
        {pending ? <>
          <button onClick={() => setCurrent(seconds)}>Confirm</button>
          <button onClick={() => setCancelled(true)}>Cancel</button>
        </> : <button onClick={() => { setCurrent(0); setSeconds(10); setCancelled(false); }}>Reset example</button>}
      </div>
    </>
  );
}

const games = {
  "Genshin Impact": "exploring Fontaine",
  "Valorant": "playing ranked",
  "Wuthering Waves": "looking for echoes",
};

function Stream() {
  const [game, setGame] = useState(Object.keys(games)[0]);
  const [question, setQuestion] = useState(0);
  return (
    <>
      <label>Stream
        <select value={game} onChange={event => setGame(event.target.value)}>
          {Object.keys(games).map(title => <option key={title}>{title}</option>)}
        </select>
      </label>
      <div role="status">
        <span>Viewer</span> {question ? "What’s the plan?" : "Which game is this?"}<br />
        <span>Rukiya</span> {question ? "We’re " + games[game] + " tonight!" : "We’re playing " + game + "."}
      </div>
      <div className="demo-controls">
        <button onClick={() => setQuestion(question ? 0 : 1)}>Ask another question</button>
      </div>
    </>
  );
}

function Channels() {
  const [input, setInput] = useState("News, general, clips, News");
  const names = input.split(",").map(value => value.trim().toLowerCase().replace(/^#/, "").replace(/\s+/g, "-")).filter(Boolean);
  const unique = [...new Set(names)];
  return <>
    <label>Channels, separated by commas
      <input maxLength={90} value={input} onChange={event => setInput(event.target.value)} />
    </label>
    <div role="status">{unique.length ? unique.map(name => "#" + name).join("  ·  ") : "Enter at least one channel."}
      {unique.length < names.length && <p>Duplicates removed</p>}
    </div>
  </>;
}

function Memory() {
  const [value, setValue] = useState("Strategy games");
  const [save, setSave] = useState(false);
  const [next, setNext] = useState(false);
  return <>
    <label>Favourite genre
      <input value={value} maxLength={42} onChange={event => { setNext(false); setValue(event.target.value); }} />
    </label>
    <label><input type="checkbox" checked={save} onChange={event => { setNext(false); setSave(event.target.checked); }} /> Remember for the next chat</label>
    <div role="status">{next ? "New chat" : "This chat"} · {(!next || save) && value.trim() ? value : "No saved preference"}</div>
    <div className="demo-controls"><button onClick={() => setNext(!next)}>{next ? "Back to first chat" : "Start new chat"}</button></div>
  </>;
}

function Greeting() {
  const [name, setName] = useState("Krishna");
  const [formal, setFormal] = useState(false);
  const member = name.trim() || "traveller";
  return <>
    <label>Member name<input value={name} maxLength={32} onChange={event => setName(event.target.value)} /></label>
    <div role="status">{formal ? "Welcome to the server, " + member + "." : "Look who finally showed up! Welcome, " + member + "!"}</div>
    <div className="demo-controls"><button onClick={() => setFormal(!formal)}>Use a {formal ? "playful" : "formal"} tone</button></div>
  </>;
}

const examples = { lxeus: Moderation, rukiya: Stream, damu: Channels, r34: Greeting, "ai-chatbot": Memory };

// Keep the original portraits framed in a wide banner.
const portraitY = { lxeus: 16, rukiya: 3, damu: 46, r34: 23 };

function moveLens(event) {
  if (event.pointerType !== "mouse" || !window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
  const art = event.currentTarget;
  const { left, top } = art.getBoundingClientRect();
  art.style.setProperty("--lens-x", (event.clientX - left) + "px");
  art.style.setProperty("--lens-y", (event.clientY - top) + "px");
}

export default function ProjectDemo({ id, settings, fallback }) {
  const project = projects[id];
  const Example = examples[id];
  const src = settings?.src || fallback || project.avatar;
  const usePortrait = src && (src === project.avatar || src === fallback) &&
    (settings?.positionY == null || settings.positionY === 50);
  const image = portfolioImage(src, usePortrait ? {
    ...settings,
    fit: src === fallback ? "cover" : settings?.fit,
    positionY: portraitY[id],
  } : settings);
  return (
    <section className={`project-demo ${styles.panel}`} aria-label={project.name + " local example"}>
      <header className={image ? styles.banner : undefined}>
        {image && (
          <div className={styles.art} aria-hidden="true" onPointerMove={moveLens}>
            <Image {...image} fill alt="" sizes="(max-width: 800px) 65vw, 34vw" />
          </div>
        )}
        <strong>{project.name}</strong>
        <span>Local demo</span>
      </header>
      <Example key={id} />
    </section>
  );
}
