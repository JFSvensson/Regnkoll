export type RadarStatus = "idle" | "loading" | "ready" | "error";

export interface CropRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface AreaOption {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly crop: CropRect;
}

export interface RadarSnapshot {
  readonly imageUrl: string;
  readonly metadataUrl: string;
  readonly validAtUtc: Date;
  readonly publishedAtUtc: Date;
}

export interface RadarViewModel {
  readonly status: RadarStatus;
  readonly areaName: string;
  readonly areaDescription: string;
  readonly validAt?: string;
  readonly publishedAt?: string;
  readonly fetchedAt?: string;
  readonly overlayMessage?: string;
  readonly errorMessage?: string;
  readonly autoRefreshEnabled: boolean;
  readonly refreshIntervalLabel: string;
  readonly sourceUrl: string;
}
