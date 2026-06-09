import test from "node:test";
import assert from "node:assert/strict";

import { AREA_OPTIONS } from "../dist/config.js";
import { BASEMAP_CITIES, SWEDEN_POLYGONS } from "../dist/ui/swedenBasemapData.js";

test("basemap polygons stay within normalized bounds", () => {
  assert.ok(SWEDEN_POLYGONS.length > 0);

  for (const polygon of SWEDEN_POLYGONS) {
    assert.ok(polygon.length >= 4);

    for (const [x, y] of polygon) {
      assert.ok(x >= 0 && x <= 1, `x=${x} outside bounds`);
      assert.ok(y >= 0 && y <= 1, `y=${y} outside bounds`);
    }
  }
});

test("basemap city ids match SMHI area-based selections", () => {
  const areaIds = AREA_OPTIONS.map((area) => area.id).filter((id) => id !== "sweden").sort();
  const cityIds = BASEMAP_CITIES.map((city) => city.id).sort();

  assert.deepEqual(cityIds, areaIds);
});

test("basemap cities stay within normalized bounds", () => {
  for (const city of BASEMAP_CITIES) {
    assert.ok(city.x >= 0 && city.x <= 1, `${city.id} x outside bounds`);
    assert.ok(city.y >= 0 && city.y <= 1, `${city.id} y outside bounds`);
  }
});
