import { AREA_OPTIONS, DEFAULT_AREA_ID, REFRESH_INTERVAL_MS, SMHI_RADAR_PRODUCT_URL, getAreaById } from "../config.js";
import { RefreshScheduler } from "./refreshScheduler.js";
import { SmhiRadarClient } from "../smhi/radarClient.js";
import { AppView } from "../ui/appView.js";
import { RadarCanvas } from "../ui/radarCanvas.js";
import type { AreaOption, RadarSnapshot, RadarViewModel } from "../types.js";

const formatDate = (value: Date): string =>
  new Intl.DateTimeFormat("sv-SE", {
    dateStyle: "short",
    timeStyle: "medium",
  }).format(value);

const formatInterval = (intervalMs: number): string => `${Math.round(intervalMs / 1_000)} sekunder`;

export class RadarApp {
  private readonly view = new AppView();
  private readonly radarCanvas = new RadarCanvas(this.view.canvas);
  private readonly client = new SmhiRadarClient(SMHI_RADAR_PRODUCT_URL);
  private readonly scheduler = new RefreshScheduler({
    intervalMs: REFRESH_INTERVAL_MS,
    run: (signal) => this.loadLatestSnapshot(signal),
  });
  private currentArea: AreaOption = getAreaById(DEFAULT_AREA_ID);
  private currentSnapshot?: RadarSnapshot;
  private lastFetchedAt?: Date;
  private autoRefreshEnabled = true;

  public start(): void {
    this.view.renderAreaOptions(AREA_OPTIONS, this.currentArea.id);
    this.view.bindAreaChange((areaId) => {
      this.currentArea = getAreaById(areaId);
      this.render();

      if (this.currentSnapshot) {
        this.radarCanvas.updateCrop(this.currentArea.crop);
      }
    });
    this.view.bindAutoRefreshChange((enabled) => {
      this.autoRefreshEnabled = enabled;
      this.scheduler.setEnabled(enabled);
      this.render();
    });
    this.view.bindManualRefresh(async () => {
      await this.scheduler.refreshNow();
    });
    this.render("loading", "Laddar radarbild...");
    this.scheduler.start();
  }

  private async loadLatestSnapshot(signal: AbortSignal): Promise<void> {
    this.render("loading", "Hämtar senaste radarbild från SMHI...");

    try {
      const snapshot = await this.client.getLatestSnapshot(signal);

      if (signal.aborted) {
        return;
      }

      await this.radarCanvas.render(snapshot.imageUrl, this.currentArea.crop);
      this.currentSnapshot = snapshot;
      this.lastFetchedAt = new Date();
      this.render("ready");
    } catch (error) {
      if (signal.aborted) {
        return;
      }

      const errorMessage = error instanceof Error ? error.message : "Okänt fel vid uppdatering.";
      this.render("error", this.currentSnapshot ? undefined : errorMessage, errorMessage);
    }
  }

  private render(
    status: RadarViewModel["status"] = this.currentSnapshot ? "ready" : "idle",
    overlayMessage?: string,
    errorMessage?: string,
  ): void {
    const viewModel: RadarViewModel = {
      status,
      areaName: this.currentArea.name,
      areaDescription: this.currentArea.description,
      autoRefreshEnabled: this.autoRefreshEnabled,
      refreshIntervalLabel: formatInterval(REFRESH_INTERVAL_MS),
      sourceUrl: this.currentSnapshot?.metadataUrl ?? SMHI_RADAR_PRODUCT_URL,
      ...(this.currentSnapshot
        ? {
            validAt: formatDate(this.currentSnapshot.validAtUtc),
            publishedAt: formatDate(this.currentSnapshot.publishedAtUtc),
          }
        : {}),
      ...(this.lastFetchedAt ? { fetchedAt: formatDate(this.lastFetchedAt) } : {}),
      ...(overlayMessage ? { overlayMessage } : {}),
      ...(errorMessage ? { errorMessage } : {}),
    };

    this.view.render(viewModel);
  }
}
