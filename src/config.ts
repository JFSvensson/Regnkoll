import type { AreaOption, CropRect } from "./types.js";

export const REFRESH_INTERVAL_MS = 60_000;

export const SMHI_RADAR_PRODUCT_URL =
  "https://opendata-download-radar.smhi.se/api/version/latest/area/sweden/product/comp.json";

const createCropRect = (x: number, y: number, width: number, height: number): CropRect => {
  if (x < 0 || y < 0 || width <= 0 || height <= 0 || x + width > 1 || y + height > 1) {
    throw new Error(`Ogiltig crop-rect: ${JSON.stringify({ x, y, width, height })}`);
  }

  return { x, y, width, height };
};

export const AREA_OPTIONS: readonly AreaOption[] = [
  {
    id: "sweden",
    name: "Hela Sverige",
    description: "Nationell överblick över hela Sverige från SMHI:s senaste composite-radar.",
    crop: createCropRect(0, 0, 1, 1),
  },
  {
    id: "angelholm",
    name: "Ängelholm",
    description: "SMHI:s radarområde kring nordvästra Skåne och södra Kattegatt.",
    crop: createCropRect(0.02, 0.68, 0.28, 0.2),
  },
  {
    id: "atvidaberg",
    name: "Åtvidaberg",
    description: "SMHI:s radarområde för Östergötland, norra Småland och kustbandet österut.",
    crop: createCropRect(0.31, 0.5, 0.28, 0.2),
  },
  {
    id: "balsta",
    name: "Bålsta",
    description: "SMHI:s radarområde runt Mälardalen, Stockholm och Uppsala.",
    crop: createCropRect(0.35, 0.39, 0.3, 0.2),
  },
  {
    id: "hemse",
    name: "Hemse",
    description: "SMHI:s radarområde kring Gotland och omgivande Östersjön.",
    crop: createCropRect(0.47, 0.47, 0.24, 0.22),
  },
  {
    id: "hudiksvall",
    name: "Hudiksvall",
    description: "SMHI:s radarområde för Gästrikland, Hälsingland och södra Bottenhavet.",
    crop: createCropRect(0.34, 0.26, 0.3, 0.22),
  },
  {
    id: "karlskrona",
    name: "Karlskrona",
    description: "SMHI:s radarområde kring sydöstra Sverige, Blekinge och södra Östersjön.",
    crop: createCropRect(0.18, 0.66, 0.3, 0.22),
  },
  {
    id: "kiruna",
    name: "Kiruna",
    description: "SMHI:s nordligaste radarområde över övre Lappland och nordvästra fjällen.",
    crop: createCropRect(0.2, 0, 0.32, 0.22),
  },
  {
    id: "leksand",
    name: "Leksand",
    description: "SMHI:s radarområde för Dalarna, Bergslagen och södra inlandet i Norrland.",
    crop: createCropRect(0.19, 0.31, 0.28, 0.22),
  },
  {
    id: "lulea",
    name: "Luleå",
    description: "SMHI:s radarområde över Norrbotten och norra Bottenviken.",
    crop: createCropRect(0.42, 0.04, 0.28, 0.2),
  },
  {
    id: "ornskoldsvik",
    name: "Örnsköldsvik",
    description: "SMHI:s radarområde för Ångermanland och mellersta Bottenhavet.",
    crop: createCropRect(0.35, 0.16, 0.28, 0.2),
  },
  {
    id: "ostersund",
    name: "Östersund",
    description: "SMHI:s radarområde för Jämtland, Härjedalen och inlandet mot norska gränsen.",
    crop: createCropRect(0.18, 0.18, 0.3, 0.22),
  },
  {
    id: "vara",
    name: "Vara",
    description: "SMHI:s radarområde kring Västergötland, Vänern och västra inlandet.",
    crop: createCropRect(0.09, 0.46, 0.28, 0.22),
  },
];

const DEFAULT_AREA = AREA_OPTIONS[0];

if (!DEFAULT_AREA) {
  throw new Error("Minst ett område måste vara definierat.");
}

export const DEFAULT_AREA_ID = DEFAULT_AREA.id;

export const getAreaById = (id: string): AreaOption =>
  AREA_OPTIONS.find((area) => area.id === id) ?? DEFAULT_AREA;
