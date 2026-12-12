import { test } from "node:test";
import assert from "node:assert/strict";
import { artworkIndex, frameSize, panelPose, PANEL_WIDTH } from "../lib/gallery-placement.mjs";

test("continuous navigation wraps in both directions across every collection size", () => {
  for (const size of [1, 2, 12, 112]) {
    const visited = new Set();
    for (let position = -size; position < 2 * size; position++) {
      const i = artworkIndex(position, size);
      assert.ok(i >= 0 && i < size);
      assert.equal(artworkIndex(position + size, size), i);
      visited.add(i);
    }
    assert.equal(visited.size, size);
  }
});

test("adjacent exhibition walls meet throughout a turn", () => {
  for (const offset of [-1.4, -1, -0.5, 0, 0.3, 1]) {
    const a = panelPose(offset);
    const b = panelPose(offset + 1);
    const dx = a.x - b.x + (Math.cos(a.angle) + Math.cos(b.angle)) * PANEL_WIDTH / 2;
    const dz = a.z - b.z - (Math.sin(a.angle) + Math.sin(b.angle)) * PANEL_WIDTH / 2;
    assert.ok(Math.hypot(dx, dz) < 1e-8);
  }
});

test("the frame fits the full image without cropping or stretching", () => {
  for (const ratio of [0.7, 1, 16 / 9, 2.4]) {
    const { width, height } = frameSize(ratio);
    assert.ok(width <= 6.4 && height <= 3.6);
    assert.ok(Math.abs(width / height - ratio) < 1e-8);
  }
});
