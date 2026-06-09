import test from "node:test";
import assert from "node:assert/strict";

import { buildCacheSafeImageUrl, extractLatestPngSnapshot } from "../dist/smhi/radarClient.js";

test("extractLatestPngSnapshot returns the latest PNG metadata", () => {
  const snapshot = extractLatestPngSnapshot(
    {
      lastFiles: [
        {
          valid: "2026-06-09 09:35",
          updated: "2026-06-09T09:36:00Z",
          formats: [{ key: "h5", link: "https://example.test/latest.h5" }],
        },
        {
          valid: "2026-06-09 09:40",
          updated: "2026-06-09T09:41:00Z",
          formats: [{ key: "png", link: "https://example.test/latest.png" }],
        },
      ],
    },
    "https://example.test/metadata.json",
  );

  assert.equal(snapshot.metadataUrl, "https://example.test/metadata.json");
  assert.equal(snapshot.validAtUtc.toISOString(), "2026-06-09T09:40:00.000Z");
  assert.equal(snapshot.publishedAtUtc.toISOString(), "2026-06-09T09:41:00.000Z");
  assert.match(snapshot.imageUrl, /^https:\/\/example\.test\/latest\.png\?ts=/);
});

test("buildCacheSafeImageUrl adds a stable timestamp query parameter", () => {
  const url = buildCacheSafeImageUrl(
    "https://example.test/radar.png?existing=true",
    new Date("2026-06-09T09:41:00Z"),
  );

  assert.equal(
    url,
    "https://example.test/radar.png?existing=true&ts=2026-06-09T09%3A41%3A00.000Z",
  );
});
