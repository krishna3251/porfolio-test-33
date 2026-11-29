"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const messages = [
  {
    id: "yt",
    author: "YouTube Live · @arjun_plays",
    badge: "STREAM",
    text: "!rukiya what build are we running for Abyss floor 12 tonight?",
  },
  {
    id: "rukiya",
    author: "Rukiya",
    badge: "AI BOT",
    text: "Running Skirk hypercarry with Furina + Escoffier. Full artifact card posted in #stream-builds.",
  },
  {
    id: "lxeus",
    author: "Lxeus",
    badge: "MOD",
    text: "Pinned build card in #stream-builds and cleared 2 duplicate spam links automatically.",
  },
];

export default function BotsShowcaseSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % messages.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <section
      className="cinema-section cinema-section--surface"
      id="bots"
      aria-labelledby="bots-title"
    >
      <div className="cinema-wrap">
        <div className="cinema-section-head">
          <div>
            <p className="cinema-eyebrow">02 · AI &amp; Bots</p>
            <h2 id="bots-title" className="cinema-h2">
              Live chat systems that run on stream.
            </h2>
          </div>
          <Link href="/bots" className="cinema-btn">
            Explore Bot Lab
          </Link>
        </div>

        <div className="cinema-bots-grid">
          <div
            className="app-frame"
            onMouseEnter={() => setActiveIndex(0)}
          >
            <div className="app-frame-bar">
              <span>#stream-builds · Discord Bridge</span>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span className="app-frame-status">
                  <span className="app-frame-dot" aria-hidden="true" />
                  Live
                </span>
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-pressed={paused}
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: 11,
                    color: "var(--p-muted)",
                    padding: "2px 8px",
                    border: "1px solid var(--p-border)",
                    borderRadius: 999,
                  }}
                >
                  {paused ? "Resume" : "Pause"}
                </button>
              </div>
            </div>

            <div className="app-frame-body" aria-live="polite">
              {messages.map((msg, idx) => (
                <div
                  key={msg.id}
                  className={`bot-msg ${idx === activeIndex ? "bot-msg--active" : ""}`}
                >
                  <div className="bot-msg-head">
                    <span className="bot-msg-author">{msg.author}</span>
                    <span className="bot-msg-badge">{msg.badge}</span>
                  </div>
                  <p>{msg.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="pipeline-card">
            <div>
              <p className="cinema-eyebrow" style={{ marginBottom: 10 }}>
                Signal Pipeline
              </p>
              <svg
                className="pipeline-diagram"
                viewBox="0 0 420 190"
                role="img"
                aria-label="YouTube chat feeds into Rukiya AI Core, which routes to Discord replies and Lxeus moderation."
              >
                {/* Lines */}
                <path
                  d="M 105 95 L 170 95 M 250 95 L 305 50 M 250 95 L 305 140"
                  stroke="rgba(255,255,255,0.18)"
                  strokeWidth="2"
                  fill="none"
                />
                <path
                  className="pipeline-pulse"
                  d="M 105 95 L 170 95 M 250 95 L 305 50 M 250 95 L 305 140"
                  stroke="#c6f19d"
                  strokeWidth="2.5"
                  fill="none"
                />

                {/* Input node */}
                <rect x="8" y="68" width="97" height="54" rx="10" fill="#0f1f10" stroke="rgba(255,255,255,0.18)" />
                <text x="56" y="92" textAnchor="middle" fill="#ffffff" fontSize="11" fontFamily="monospace">
                  YouTube
                </text>
                <text x="56" y="109" textAnchor="middle" fill="#9aa39a" fontSize="9.5" fontFamily="monospace">
                  Live Chat
                </text>

                {/* Processor node */}
                <rect x="170" y="62" width="80" height="66" rx="12" fill="#c6f19d" />
                <text x="210" y="92" textAnchor="middle" fill="#0f1f10" fontSize="11.5" fontWeight="600" fontFamily="monospace">
                  Rukiya
                </text>
                <text x="210" y="109" textAnchor="middle" fill="#0f1f10" fontSize="9.5" fontFamily="monospace">
                  AI Core
                </text>

                {/* Output lane 1 */}
                <rect x="305" y="24" width="107" height="52" rx="10" fill="#0f1f10" stroke="rgba(198,241,157,0.4)" />
                <text x="358" y="47" textAnchor="middle" fill="#ffffff" fontSize="11" fontFamily="monospace">
                  Discord
                </text>
                <text x="358" y="63" textAnchor="middle" fill="#c6f19d" fontSize="9.5" fontFamily="monospace">
                  Instant Reply
                </text>

                {/* Output lane 2 */}
                <rect x="305" y="114" width="107" height="52" rx="10" fill="#0f1f10" stroke="rgba(255,255,255,0.18)" />
                <text x="358" y="137" textAnchor="middle" fill="#ffffff" fontSize="11" fontFamily="monospace">
                  Lxeus
                </text>
                <text x="358" y="153" textAnchor="middle" fill="#9aa39a" fontSize="9.5" fontFamily="monospace">
                  Auto-Mod
                </text>
              </svg>
            </div>

            <div className="pipeline-meta">
              <div className="pipeline-stat">
                <strong>Rukiya</strong>
                <span>YouTube + Discord AI</span>
              </div>
              <div className="pipeline-stat">
                <strong>Lxeus</strong>
                <span>Moderation &amp; commands</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
