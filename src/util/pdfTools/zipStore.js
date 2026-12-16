import { PDF_LIMITS, inputError } from "./pdfRuntime.js";
const table = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let i = 0; i < 8; i++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});
export function crc32(bytes) {
  let n = 0xffffffff;
  for (const b of bytes) n = table[(n ^ b) & 255] ^ (n >>> 8);
  return (n ^ 0xffffffff) >>> 0;
}
export function createZip(entries) {
  if (!entries.length || entries.length > 1000)
    throw inputError("Choose between 1 and 1,000 files for a ZIP.");
  const used = new Set(),
    encoder = new TextEncoder();
  const records = entries.map((entry) => {
    const safe =
      Array.from(String(entry.name || "file"), (ch) =>
        ch.charCodeAt(0) < 32 || ch.charCodeAt(0) === 127 ? "_" : ch,
      )
        .join("")
        .replace(/[\\/:*?"<>|]/g, "_")
        .replace(/^\.+/, "file")
        .slice(0, 180) || "file";
    let name = safe,
      suffix = 1;
    const dot = safe.lastIndexOf("."),
      stem = dot > 0 ? safe.slice(0, dot) : safe,
      ext = dot > 0 ? safe.slice(dot) : "";
    while (used.has(name.toLowerCase())) name = stem + "-" + ++suffix + ext;
    used.add(name.toLowerCase());
    const bytes =
      entry.bytes instanceof Uint8Array
        ? entry.bytes
        : new Uint8Array(entry.bytes);
    return { name: encoder.encode(name), bytes };
  });
  const total =
    22 +
    records.reduce((n, r) => n + 76 + r.name.length * 2 + r.bytes.length, 0);
  if (total > PDF_LIMITS.resultBytes)
    throw inputError(
      "The ZIP would exceed 50 MB. Export fewer pages or smaller images.",
    );
  const bytes = new Uint8Array(total),
    view = new DataView(bytes.buffer);
  let offset = 0;
  const u16 = (at, value) => view.setUint16(at, value, true),
    u32 = (at, value) => view.setUint32(at, value, true);
  for (const r of records) {
    r.offset = offset;
    r.crc = crc32(r.bytes);
    u32(offset, 0x04034b50);
    u16(offset + 4, 20);
    u16(offset + 6, 0x800);
    u16(offset + 12, 33);
    u32(offset + 14, r.crc);
    u32(offset + 18, r.bytes.length);
    u32(offset + 22, r.bytes.length);
    u16(offset + 26, r.name.length);
    bytes.set(r.name, offset + 30);
    bytes.set(r.bytes, offset + 30 + r.name.length);
    offset += 30 + r.name.length + r.bytes.length;
  }
  const directory = offset;
  for (const r of records) {
    u32(offset, 0x02014b50);
    u16(offset + 4, 20);
    u16(offset + 6, 20);
    u16(offset + 8, 0x800);
    u16(offset + 14, 33);
    u32(offset + 16, r.crc);
    u32(offset + 20, r.bytes.length);
    u32(offset + 24, r.bytes.length);
    u16(offset + 28, r.name.length);
    u32(offset + 42, r.offset);
    bytes.set(r.name, offset + 46);
    offset += 46 + r.name.length;
  }
  u32(offset, 0x06054b50);
  u16(offset + 8, records.length);
  u16(offset + 10, records.length);
  u32(offset + 12, offset - directory);
  u32(offset + 16, directory);
  return bytes;
}
