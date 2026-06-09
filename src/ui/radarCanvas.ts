import type { CropRect } from "../types.js";
import { createSwedenBasemapDataUrl } from "./swedenBasemap.js";

const loadImage = async (url: string): Promise<HTMLImageElement> => {
  const image = new Image();
  image.crossOrigin = "anonymous";

  const loaded = new Promise<HTMLImageElement>((resolve, reject) => {
    image.addEventListener("load", () => resolve(image), { once: true });
    image.addEventListener("error", () => reject(new Error("Kunde inte läsa radarbilden.")), {
      once: true,
    });
  });

  image.src = url;
  return loaded;
};

export class RadarCanvas {
  private readonly context: CanvasRenderingContext2D;
  private readonly resizeObserver: ResizeObserver;
  private readonly basemapImagePromise = loadImage(createSwedenBasemapDataUrl());
  private basemapImage?: HTMLImageElement;
  private currentImage?: HTMLImageElement;
  private currentCrop?: CropRect;

  public constructor(private readonly canvas: HTMLCanvasElement) {
    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("Browsern stöder inte canvas-rendering.");
    }

    this.context = context;
    this.resizeObserver = new ResizeObserver(() => {
      this.resizeToDisplaySize();
      this.redraw();
    });
    this.resizeObserver.observe(canvas);
  }

  public async render(url: string, crop: CropRect): Promise<void> {
    const [image, basemapImage] = await Promise.all([loadImage(url), this.basemapImagePromise]);
    this.basemapImage = basemapImage;
    this.currentImage = image;
    this.currentCrop = crop;
    this.resizeToDisplaySize();
    this.redraw();
  }

  public updateCrop(crop: CropRect): void {
    this.currentCrop = crop;
    this.redraw();
  }

  private resizeToDisplaySize(): void {
    const { clientWidth, clientHeight } = this.canvas;

    if (clientWidth === 0 || clientHeight === 0) {
      return;
    }

    const devicePixelRatio = window.devicePixelRatio || 1;
    const width = Math.round(clientWidth * devicePixelRatio);
    const height = Math.round(clientHeight * devicePixelRatio);

    if (this.canvas.width === width && this.canvas.height === height) {
      return;
    }

    this.canvas.width = width;
    this.canvas.height = height;
  }

  private redraw(): void {
    if (!this.currentImage || !this.currentCrop || !this.basemapImage) {
      return;
    }

    const { width, height } = this.canvas;

    if (width === 0 || height === 0) {
      return;
    }

    const sourceX = this.currentImage.width * this.currentCrop.x;
    const sourceY = this.currentImage.height * this.currentCrop.y;
    const sourceWidth = this.currentImage.width * this.currentCrop.width;
    const sourceHeight = this.currentImage.height * this.currentCrop.height;
    const destinationRect = this.getContainedDestinationRect(sourceWidth, sourceHeight, width, height);

    this.context.clearRect(0, 0, width, height);
    this.context.fillStyle = "#081120";
    this.context.fillRect(0, 0, width, height);
    this.context.imageSmoothingEnabled = true;
    this.context.imageSmoothingQuality = "high";

    this.context.drawImage(
      this.basemapImage,
      this.basemapImage.width * this.currentCrop.x,
      this.basemapImage.height * this.currentCrop.y,
      this.basemapImage.width * this.currentCrop.width,
      this.basemapImage.height * this.currentCrop.height,
      destinationRect.x,
      destinationRect.y,
      destinationRect.width,
      destinationRect.height,
    );

    this.context.drawImage(
      this.currentImage,
      sourceX,
      sourceY,
      sourceWidth,
      sourceHeight,
      destinationRect.x,
      destinationRect.y,
      destinationRect.width,
      destinationRect.height,
    );

    this.context.strokeStyle = "rgba(216, 232, 255, 0.18)";
    this.context.lineWidth = 2;
    this.context.strokeRect(
      destinationRect.x,
      destinationRect.y,
      destinationRect.width,
      destinationRect.height,
    );
  }

  private getContainedDestinationRect(
    sourceWidth: number,
    sourceHeight: number,
    targetWidth: number,
    targetHeight: number,
  ): { x: number; y: number; width: number; height: number } {
    const scale = Math.min(targetWidth / sourceWidth, targetHeight / sourceHeight);
    const width = sourceWidth * scale;
    const height = sourceHeight * scale;

    return {
      x: (targetWidth - width) / 2,
      y: (targetHeight - height) / 2,
      width,
      height,
    };
  }
}
