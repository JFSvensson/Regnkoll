export interface RefreshSchedulerOptions {
  readonly intervalMs: number;
  readonly run: (signal: AbortSignal) => Promise<void>;
}

export class RefreshScheduler {
  private timeoutId: number | undefined;
  private abortController: AbortController | undefined;
  private enabled = true;
  private running = false;
  private refreshAfterCurrentRun = false;

  public constructor(private readonly options: RefreshSchedulerOptions) {}

  public start(): void {
    this.enabled = true;
    void this.execute({ ignoreEnabled: false });
  }

  public stop(): void {
    this.enabled = false;
    this.clearScheduledRun();
    this.abortController?.abort();
  }

  public setEnabled(enabled: boolean): void {
    if (enabled === this.enabled) {
      return;
    }

    if (enabled) {
      this.start();
      return;
    }

    this.stop();
  }

  public async refreshNow(): Promise<void> {
    if (this.running) {
      this.refreshAfterCurrentRun = true;
      this.abortController?.abort();
      return;
    }

    await this.execute({ ignoreEnabled: true });
  }

  private async execute(options: { ignoreEnabled: boolean }): Promise<void> {
    if ((!this.enabled && !options.ignoreEnabled) || this.running) {
      return;
    }

    this.running = true;
    this.abortController = new AbortController();

    try {
      await this.options.run(this.abortController.signal);
    } finally {
      this.running = false;
      this.abortController = undefined;

      if (this.refreshAfterCurrentRun && this.enabled) {
        this.refreshAfterCurrentRun = false;
        void this.execute({ ignoreEnabled: false });
        return;
      }

      if (this.enabled) {
        this.scheduleNextRun();
      }
    }
  }

  private scheduleNextRun(): void {
    this.clearScheduledRun();
    this.timeoutId = window.setTimeout(() => {
      void this.execute({ ignoreEnabled: false });
    }, this.options.intervalMs);
  }

  private clearScheduledRun(): void {
    if (this.timeoutId !== undefined) {
      window.clearTimeout(this.timeoutId);
      this.timeoutId = undefined;
    }
  }
}
