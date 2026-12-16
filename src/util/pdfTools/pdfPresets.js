export const PRESET_KEY = "undersigned.pdf.settings.v1";
const enumOf =
  (...values) =>
  (v) =>
    values.includes(v) ? v : undefined;
const numeric = (min, max) => (v) =>
  typeof v !== "object" &&
  String(v).trim() &&
  Number.isFinite(Number(v)) &&
  Number(v) >= min &&
  Number(v) <= max
    ? String(v)
    : undefined;
const bool = (v) => (typeof v === "boolean" ? v : undefined);
const size = { size: numeric(0.001, 50), unit: enumOf("KB", "MB") };
const specs = {
  organize: { blankPaper: enumOf("match", "A4", "Letter") },
  export: {
    format: enumOf("jpeg", "png"),
    dpi: enumOf("72", "120", "150"),
    quality: numeric(0.5, 1),
  },
  watermark: {
    size: numeric(12, 96),
    opacity: numeric(0.05, 0.6),
    placement: enumOf("diagonal", "center", "top", "bottom"),
    color: enumOf("gray", "red", "blue"),
  },
  number: {
    start: numeric(0, 1000000),
    font: numeric(6, 24),
    margin: numeric(12, 96),
    position: enumOf(
      "top-left",
      "top-center",
      "top-right",
      "bottom-left",
      "bottom-center",
      "bottom-right",
    ),
    format: enumOf("plain", "total"),
    skipCover: bool,
  },
  images: {
    paper: enumOf("A4", "Letter"),
    orientation: enumOf("auto", "portrait", "landscape"),
    margin: numeric(0, 100),
    fit: enumOf("contain", "cover"),
    background: (v) =>
      typeof v === "string" && /^#[a-f0-9]{6}$/i.test(v) ? v : undefined,
  },
  compress: { ...size, useTarget: bool },
  split: { ...size, mode: enumOf("pages", "size") },
};
specs.submit = {
  ...specs.number,
  ...size,
  numbering: bool,
  optimize: bool,
  useLimit: bool,
  blankPaper: enumOf("match", "A4", "Letter"),
};
export function safeSettings(tool, config) {
  return Object.fromEntries(
    Object.entries(specs[tool] || {}).flatMap(([key, read]) => {
      const value = read(config?.[key]);
      return value === undefined ? [] : [[key, value]];
    }),
  );
}
export function readPresets(storage) {
  try {
    const raw = storage.getItem(PRESET_KEY);
    if (!raw || raw.length > 12000) return {};
    const parsed = JSON.parse(raw);
    return Object.fromEntries(
      Object.keys(specs).flatMap((tool) => {
        const next = safeSettings(tool, parsed?.[tool]);
        return Object.keys(next).length ? [[tool, next]] : [];
      }),
    );
  } catch {
    return {};
  }
}
export function savePreset(storage, tool, config) {
  const presets = readPresets(storage),
    next = safeSettings(tool, config);
  if (Object.keys(next).length) presets[tool] = next;
  else delete presets[tool];
  if (Object.keys(presets).length)
    storage.setItem(PRESET_KEY, JSON.stringify(presets));
  else storage.removeItem(PRESET_KEY);
  return presets;
}
export function forgetPreset(storage, tool) {
  const presets = readPresets(storage);
  delete presets[tool];
  if (Object.keys(presets).length)
    storage.setItem(PRESET_KEY, JSON.stringify(presets));
  else storage.removeItem(PRESET_KEY);
  return presets;
}
export const supportsPreset = (tool) => !!specs[tool];
