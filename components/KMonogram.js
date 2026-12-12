export const K_MONOGRAM_PATH =
  "M 18 10 L 40 10 L 40 42 L 68 10 L 92 10 L 58 48 L 94 90 L 68 90 L 40 56 L 40 90 L 18 90 Z";

// Inscribed circle inside the solid stem/junction of the K path (in 100x100 viewBox)
export const K_MONOGRAM_CENTRE = [32, 50];
export const K_MONOGRAM_RIN = 14;

export default function KMonogram({ className = "", size = 24, title, feather = false }) {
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
      {feather ? (
        <>
          <path d="M10 19h17v33l16-19 12 10-13 14 33 34H52L27 64v27H10z" />
          <path d="M36 53Q38 7 92 4Q95 51 36 53Z" fill="#57c8eb" />
          <path d="M43 47Q49 17 82 14Q81 44 43 47Z" />
          <circle cx="65" cy="30" r="10" fill="#10171d" />
          <path d="M32 56L63 30" stroke="#10171d" strokeWidth="4" />
        </>
      ) : <path d={K_MONOGRAM_PATH} />}
    </svg>
  );
}
