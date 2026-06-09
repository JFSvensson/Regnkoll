import type { RadarSnapshot } from "../types.js";

interface SmhiFormatResponse {
  readonly key?: string;
  readonly link?: string;
  readonly updated?: string;
}

interface SmhiFileResponse {
  readonly valid?: string;
  readonly updated?: string;
  readonly formats?: readonly SmhiFormatResponse[];
}

interface SmhiProductResponse {
  readonly lastFiles?: readonly SmhiFileResponse[];
}

const parseUtcTimestamp = (value: string, label: string): Date => {
  const parsed = new Date(value.includes("T") ? value : `${value.replace(" ", "T")}Z`);

  if (Number.isNaN(parsed.valueOf())) {
    throw new Error(`Ogiltig tidsstämpel för ${label}: ${value}`);
  }

  return parsed;
};

export const extractLatestPngSnapshot = (
  response: SmhiProductResponse,
  metadataUrl: string,
): RadarSnapshot => {
  const lastFiles = response.lastFiles;

  if (!lastFiles || lastFiles.length === 0) {
    throw new Error("SMHI-svaret saknar senaste radarfiler.");
  }

  const latestPngFile = lastFiles.find((file) =>
    file.formats?.some((format) => format.key === "png" && Boolean(format.link)),
  );

  if (!latestPngFile) {
    throw new Error("SMHI-svaret innehåller ingen PNG-radarfil.");
  }

  const pngFormat = latestPngFile.formats?.find(
    (format) => format.key === "png" && typeof format.link === "string",
  );

  if (!pngFormat?.link || !latestPngFile.valid || !latestPngFile.updated) {
    throw new Error("SMHI-svaret saknar nödvändig metadata för senaste PNG-fil.");
  }

  const publishedAtUtc = parseUtcTimestamp(latestPngFile.updated, "publicerad tid");
  const imageUrl = buildCacheSafeImageUrl(pngFormat.link, publishedAtUtc);

  return {
    imageUrl,
    metadataUrl,
    validAtUtc: parseUtcTimestamp(latestPngFile.valid, "giltig tid"),
    publishedAtUtc,
  };
};

export const buildCacheSafeImageUrl = (url: string, cacheKey: Date): string => {
  const imageUrl = new URL(url);
  imageUrl.searchParams.set("ts", cacheKey.toISOString());
  return imageUrl.toString();
};

export class SmhiRadarClient {
  public constructor(private readonly metadataUrl: string) {}

  public async getLatestSnapshot(signal: AbortSignal): Promise<RadarSnapshot> {
    const response = await fetch(this.metadataUrl, {
      headers: {
        accept: "application/json",
      },
      signal,
    });

    if (!response.ok) {
      throw new Error(`SMHI svarade med ${response.status} ${response.statusText}.`);
    }

    const payload = (await response.json()) as SmhiProductResponse;
    return extractLatestPngSnapshot(payload, this.metadataUrl);
  }
}
