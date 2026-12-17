import { STUDY_TYPOGRAPHY_CLASSES } from "./studyTypography.js";
export const STUDY_TEXT_KEY = "undersigned:study-text:v1";
export const STUDY_TEXT_OPTIONS = [
  { value: "small", label: "Small" },
  { value: "default", label: "Default" },
  { value: "larger", label: "Larger" },
  { value: "largest", label: "Largest" },
];
export const STUDY_TEXT_SIZES = STUDY_TEXT_OPTIONS.map(({ value }) => value);
let size = "default";
let initialized = false;
let persistent = true;
const defaultSnapshot = { size: "default", persistent: true };
let snapshot = defaultSnapshot;
const listeners = new Set();
function readSize() {
  try {
    const raw = localStorage.getItem(STUDY_TEXT_KEY);
    persistent = true;
    let saved;
    try {
      saved = JSON.parse(raw);
    } catch {
      return "default";
    }
    return saved?.version === 1 && STUDY_TEXT_SIZES.includes(saved.size)
      ? saved.size
      : "default";
  } catch {
    persistent = false;
    return "default";
  }
}
function apply(value) {
  size = value;
  document.documentElement.dataset.studyTextSize = size;
  document.documentElement.classList.add(...STUDY_TYPOGRAPHY_CLASSES);
  snapshot = { size, persistent };
  listeners.forEach((listener) => listener());
}
export function initializeStudyTextSize() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  apply(readSize());
  window.addEventListener("storage", (event) => {
    if (event.key === STUDY_TEXT_KEY || event.key === null) apply(readSize());
  });
}
export function setStudyTextSize(value) {
  if (!STUDY_TEXT_SIZES.includes(value)) return;
  try {
    localStorage.setItem(
      STUDY_TEXT_KEY,
      JSON.stringify({ version: 1, size: value }),
    );
    persistent = true;
  } catch {
    persistent = false;
  }
  apply(value);
}
export const getStudyTextSize = () => size;
export const getDefaultStudyTextSize = () => "default";
export function subscribeStudyTextSize(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const getStudyTextPreference = () => snapshot;
export const getDefaultStudyTextPreference = () => defaultSnapshot;
