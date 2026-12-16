// Capability only; unsupported read-aloud must never prevent reading.
export function hasResourceSpeech() {
  return (
    typeof window !== "undefined" &&
    typeof window.speechSynthesis?.getVoices === "function" &&
    typeof window.SpeechSynthesisUtterance === "function"
  );
}
