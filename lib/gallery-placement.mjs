// Each panel is tangent to the same circular track. Use unwrapped coordinates
// for motion, then wrap only the lookup so the last-to-first turn is seamless.
export function artworkIndex(position, count) {
  return ((Math.round(position) % count) + count) % count;
}

export const PANEL_WIDTH = 7.4;
const step = 0.49;
const radius = PANEL_WIDTH / (2 * Math.tan(step / 2));

export function panelPose(offset) {
  const angle = offset * step;
  return {
    angle,
    x: radius * Math.sin(angle),
    z: radius * (Math.cos(angle) - 1),
  };
}

export function frameSize(ratio) {
  return {
    width: Math.min(6.4, ratio * 3.6),
    height: Math.min(3.6, 6.4 / ratio),
  };
}
