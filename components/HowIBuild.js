const steps = [
  [
    "01",
    "Find the point",
    "Start with the player or user, what they need in three seconds, and how the finished piece should read.",
  ],
  [
    "02",
    "Build a first version",
    "Prototype the real interaction or composition early so weak ideas fail fast.",
  ],
  [
    "03",
    "Refine the details",
    "Tighten typography, silhouette lighting, motion curves, and edge cases around the strongest core.",
  ],
  [
    "04",
    "Test and ship",
    "Verify performance and accessibility across desktop and phone, then publish.",
  ],
];

export default function HowIBuild() {
  return (
    <section
      className="cinema-section cinema-section--surface"
      id="process"
      aria-labelledby="process-title"
    >
      <div className="cinema-wrap">
        <div className="cinema-section-head">
          <div>
            <p className="cinema-eyebrow">05 · Process</p>
            <h2 id="process-title" className="cinema-h2">
              How I build.
            </h2>
          </div>
        </div>

        <ol className="cinema-steps">
          {steps.map(([num, title, copy]) => (
            <li key={title} className="cinema-step">
              <span className="cinema-step-num">{num}</span>
              <h3>{title}</h3>
              <p>{copy}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
