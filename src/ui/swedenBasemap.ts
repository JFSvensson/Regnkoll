import type { CropRect } from "../types.js";
import { BASEMAP_CITIES, SWEDEN_POLYGONS } from "./swedenBasemapData.js";

interface DrawRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

const MAP_FRAME = {
  x: 0.153,
  y: 0.032,
  width: 0.592,
  height: 0.958,
} as const;

const projectPointIntoRadar = (
  x: number,
  y: number,
  crop: CropRect,
  destinationRect: DrawRect,
): readonly [number, number] => {
  const radarX = MAP_FRAME.x + x * MAP_FRAME.width;
  const radarY = MAP_FRAME.y + y * MAP_FRAME.height;

  return [
    destinationRect.x + ((radarX - crop.x) / crop.width) * destinationRect.width,
    destinationRect.y + ((radarY - crop.y) / crop.height) * destinationRect.height,
  ];
};

const isVisibleWithinCrop = (x: number, y: number, crop: CropRect, margin = 0.02): boolean => {
  const radarX = MAP_FRAME.x + x * MAP_FRAME.width;
  const radarY = MAP_FRAME.y + y * MAP_FRAME.height;

  return (
    radarX >= crop.x - margin &&
    radarX <= crop.x + crop.width + margin &&
    radarY >= crop.y - margin &&
    radarY <= crop.y + crop.height + margin
  );
};

const drawBackgroundGrid = (context: CanvasRenderingContext2D, destinationRect: DrawRect): void => {
  const seaGradient = context.createLinearGradient(
    destinationRect.x,
    destinationRect.y,
    destinationRect.x,
    destinationRect.y + destinationRect.height,
  );
  seaGradient.addColorStop(0, "#0d223d");
  seaGradient.addColorStop(1, "#071220");

  context.fillStyle = seaGradient;
  context.fillRect(destinationRect.x, destinationRect.y, destinationRect.width, destinationRect.height);

  context.strokeStyle = "rgba(215, 232, 255, 0.07)";
  context.lineWidth = 1;

  for (let index = 1; index < 8; index += 1) {
    const x = destinationRect.x + (destinationRect.width / 8) * index;
    const y = destinationRect.y + (destinationRect.height / 8) * index;

    context.beginPath();
    context.moveTo(x, destinationRect.y);
    context.lineTo(x, destinationRect.y + destinationRect.height);
    context.stroke();

    context.beginPath();
    context.moveTo(destinationRect.x, y);
    context.lineTo(destinationRect.x + destinationRect.width, y);
    context.stroke();
  }
};

const drawPolygon = (
  context: CanvasRenderingContext2D,
  polygon: readonly (readonly [number, number])[],
  crop: CropRect,
  destinationRect: DrawRect,
): void => {
  const firstPoint = polygon[0];

  if (!firstPoint) {
    return;
  }

  const [firstX, firstY] = projectPointIntoRadar(firstPoint[0], firstPoint[1], crop, destinationRect);
  context.beginPath();
  context.moveTo(firstX, firstY);

  for (let index = 1; index < polygon.length; index += 1) {
    const point = polygon[index];

    if (!point) {
      continue;
    }

    const [x, y] = projectPointIntoRadar(point[0], point[1], crop, destinationRect);
    context.lineTo(x, y);
  }

  context.closePath();
  context.fill();
  context.stroke();
};

const drawCities = (
  context: CanvasRenderingContext2D,
  crop: CropRect,
  destinationRect: DrawRect,
): void => {
  const fontSize = Math.max(11, destinationRect.width * 0.018);
  const markerRadius = Math.max(2.6, destinationRect.width * 0.0055);

  context.font = `600 ${fontSize}px system-ui, sans-serif`;
  context.textBaseline = "middle";

  for (const city of BASEMAP_CITIES) {
    if (!isVisibleWithinCrop(city.x, city.y, crop)) {
      continue;
    }

    const [x, y] = projectPointIntoRadar(city.x, city.y, crop, destinationRect);

    context.fillStyle = "#eef8ff";
    context.strokeStyle = "#5dc1ff";
    context.lineWidth = 2;
    context.beginPath();
    context.arc(x, y, markerRadius, 0, Math.PI * 2);
    context.fill();
    context.stroke();

    context.strokeStyle = "rgba(7, 18, 32, 0.85)";
    context.lineWidth = 3;
    context.strokeText(city.label, x + markerRadius + 6, y);
    context.fillStyle = "#f5fbff";
    context.fillText(city.label, x + markerRadius + 6, y);
  }
};

export const drawSwedenBasemap = (
  context: CanvasRenderingContext2D,
  crop: CropRect,
  destinationRect: DrawRect,
): void => {
  context.save();
  context.beginPath();
  context.rect(destinationRect.x, destinationRect.y, destinationRect.width, destinationRect.height);
  context.clip();

  drawBackgroundGrid(context, destinationRect);

  context.fillStyle = "#24425c";
  context.strokeStyle = "rgba(226, 239, 255, 0.48)";
  context.lineJoin = "round";
  context.lineWidth = Math.max(1.2, destinationRect.width * 0.0025);

  for (const polygon of SWEDEN_POLYGONS) {
    drawPolygon(context, polygon, crop, destinationRect);
  }

  drawCities(context, crop, destinationRect);
  context.restore();
};
