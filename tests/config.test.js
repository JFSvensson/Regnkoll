import test from "node:test";
import assert from "node:assert/strict";

import { AREA_OPTIONS, getAreaById } from "../dist/config.js";

test("area options use valid normalized crop rectangles", () => {
  for (const area of AREA_OPTIONS) {
    assert.ok(area.crop.x >= 0);
    assert.ok(area.crop.y >= 0);
    assert.ok(area.crop.width > 0);
    assert.ok(area.crop.height > 0);
    assert.ok(area.crop.x + area.crop.width <= 1);
    assert.ok(area.crop.y + area.crop.height <= 1);
  }
});

test("unknown areas fall back to Sweden", () => {
  assert.equal(getAreaById("does-not-exist").id, "sweden");
});

test("area options cover the current SMHI area keys", () => {
  assert.deepEqual(
    AREA_OPTIONS.map((area) => area.id),
    [
      "sweden",
      "angelholm",
      "atvidaberg",
      "balsta",
      "hemse",
      "hudiksvall",
      "karlskrona",
      "kiruna",
      "leksand",
      "lulea",
      "ornskoldsvik",
      "ostersund",
      "vara",
    ],
  );
});
