export const K_MONOGRAM_PATH =
  "M 18 10 L 40 10 L 40 42 L 68 10 L 92 10 L 58 48 L 94 90 L 68 90 L 40 56 L 40 90 L 18 90 Z";

// Inscribed circle inside the solid stem/junction of the K path (in 100x100 viewBox)
export const K_MONOGRAM_CENTRE = [32, 50];
export const K_MONOGRAM_RIN = 14;

export default function KMonogram({ className = "", size = 24, title }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="currentColor"
      aria-hidden={title ? undefined : "true"}
      role={title ? "img" : undefined}
    >
      {title ? <title>{title}</title> : null}
      <path d={K_MONOGRAM_PATH} />
    </svg>
  );
}
