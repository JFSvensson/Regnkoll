import type { AreaOption, RadarStatus, RadarViewModel } from "../types.js";

interface AppViewElements {
  readonly areaSelect: HTMLSelectElement;
  readonly refreshButton: HTMLButtonElement;
  readonly autoRefresh: HTMLInputElement;
  readonly areaDescription: HTMLElement;
  readonly statusText: HTMLElement;
  readonly statusDot: HTMLElement;
  readonly overlay: HTMLElement;
  readonly overlayText: HTMLElement;
  readonly validAt: HTMLElement;
  readonly publishedAt: HTMLElement;
  readonly fetchedAt: HTMLElement;
  readonly refreshNote: HTMLElement;
  readonly interval: HTMLElement;
  readonly sourceLink: HTMLAnchorElement;
}

const requireElement = <TElement extends Element>(
  selector: string,
  parent: ParentNode = document,
): TElement => {
  const element = parent.querySelector<TElement>(selector);

  if (!element) {
    throw new Error(`Saknar element i DOM: ${selector}`);
  }

  return element;
};

const statusTextByState: Record<RadarStatus, string> = {
  idle: "Väntar",
  loading: "Laddar",
  ready: "Visar senaste radar",
  error: "Kunde inte uppdatera",
};

const statusToneByState: Record<RadarStatus, string> = {
  idle: "idle",
  loading: "loading",
  ready: "ok",
  error: "error",
};

export class AppView {
  private readonly elements: AppViewElements;

  public constructor() {
    this.elements = {
      areaSelect: requireElement<HTMLSelectElement>("[data-area-select]"),
      refreshButton: requireElement<HTMLButtonElement>("[data-refresh-button]"),
      autoRefresh: requireElement<HTMLInputElement>("[data-auto-refresh]"),
      areaDescription: requireElement<HTMLElement>("[data-area-description]"),
      statusText: requireElement<HTMLElement>("[data-status-text]"),
      statusDot: requireElement<HTMLElement>("[data-status-dot]"),
      overlay: requireElement<HTMLElement>("[data-overlay]"),
      overlayText: requireElement<HTMLElement>("[data-overlay-text]"),
      validAt: requireElement<HTMLElement>("[data-valid-at]"),
      publishedAt: requireElement<HTMLElement>("[data-published-at]"),
      fetchedAt: requireElement<HTMLElement>("[data-fetched-at]"),
      refreshNote: requireElement<HTMLElement>("[data-refresh-note]"),
      interval: requireElement<HTMLElement>("[data-interval]"),
      sourceLink: requireElement<HTMLAnchorElement>("[data-source-link]"),
    };
  }

  public get canvas(): HTMLCanvasElement {
    return requireElement<HTMLCanvasElement>("[data-radar-canvas]");
  }

  public renderAreaOptions(options: readonly AreaOption[], selectedAreaId: string): void {
    this.elements.areaSelect.innerHTML = options
      .map(
        (area) =>
          `<option value="${area.id}"${area.id === selectedAreaId ? " selected" : ""}>${area.name}</option>`,
      )
      .join("");
  }

  public bindAreaChange(handler: (areaId: string) => void): void {
    this.elements.areaSelect.addEventListener("change", () => {
      handler(this.elements.areaSelect.value);
    });
  }

  public bindAutoRefreshChange(handler: (enabled: boolean) => void): void {
    this.elements.autoRefresh.addEventListener("change", () => {
      handler(this.elements.autoRefresh.checked);
    });
  }

  public bindManualRefresh(handler: () => void): void {
    this.elements.refreshButton.addEventListener("click", () => {
      void handler();
    });
  }

  public render(viewModel: RadarViewModel): void {
    this.elements.areaDescription.textContent = viewModel.areaDescription;
    this.elements.statusText.textContent =
      viewModel.errorMessage ?? statusTextByState[viewModel.status];
    this.elements.statusDot.setAttribute("data-tone", statusToneByState[viewModel.status]);
    this.elements.validAt.textContent = viewModel.validAt ?? "—";
    this.elements.publishedAt.textContent = viewModel.publishedAt ?? "—";
    this.elements.fetchedAt.textContent = viewModel.fetchedAt ?? "—";
    this.elements.autoRefresh.checked = viewModel.autoRefreshEnabled;
    this.elements.refreshNote.textContent = viewModel.autoRefreshEnabled
      ? `Uppdateras automatiskt varje ${viewModel.refreshIntervalLabel}.`
      : "Automatisk uppdatering är pausad.";
    this.elements.interval.textContent = viewModel.refreshIntervalLabel;
    this.elements.sourceLink.href = viewModel.sourceUrl;
    this.elements.refreshButton.disabled = viewModel.status === "loading";

    if (viewModel.overlayMessage) {
      this.elements.overlayText.textContent = viewModel.overlayMessage;
      this.elements.overlay.setAttribute("data-hidden", "false");
      return;
    }

    this.elements.overlay.setAttribute("data-hidden", "true");
  }
}
