import { imageType, inputError, PDF_LIMITS } from "../pdfRuntime.js";
export function imageMetadata(bytes) {
  const b = new Uint8Array(bytes),
    type = imageType(b),
    view = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let width = 0,
    height = 0,
    orientation = 1;
  if (type === "image/png") {
    if (b.length < 24) throw inputError("This PNG is incomplete.");
    width = view.getUint32(16);
    height = view.getUint32(20);
  } else {
    let pos = 2;
    while (pos + 4 <= b.length) {
      if (b[pos] !== 255) {
        pos++;
        continue;
      }
      const marker = b[pos + 1];
      pos += 2;
      if (marker === 0xda || marker === 0xd9) break;
      if (
        marker === 0xd8 ||
        marker === 0x01 ||
        (marker >= 0xd0 && marker <= 0xd7)
      )
        continue;
      if (pos + 2 > b.length) break;
      const length = view.getUint16(pos);
      if (length < 2 || pos + length > b.length) break;
      if (
        [
          0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd,
          0xce, 0xcf,
        ].includes(marker) &&
        length >= 7
      ) {
        height = view.getUint16(pos + 3);
        width = view.getUint16(pos + 5);
      }
      if (
        marker === 0xe1 &&
        length > 14 &&
        b[pos + 2] === 69 &&
        b[pos + 3] === 120 &&
        b[pos + 4] === 105 &&
        b[pos + 5] === 102
      ) {
        try {
          const t = pos + 8,
            little = view.getUint16(t) === 0x4949;
          const ifd = t + view.getUint32(t + 4, little),
            n = view.getUint16(ifd, little);
          for (let i = 0; i < Math.min(n, 100); i++) {
            const entry = ifd + 2 + i * 12;
            if (entry + 12 > pos + length) break;
            if (view.getUint16(entry, little) === 0x112) {
              const value = view.getUint16(entry + 8, little);
              if (value >= 1 && value <= 8) orientation = value;
              break;
            }
          }
        } catch {
          /* Invalid optional EXIF is ignored; image decoding is still verified when building. */
        }
      }
      pos += length;
    }
  }
  if (!width || !height)
    throw inputError("This image has no readable dimensions.");
  if (width * height > PDF_LIMITS.imagePixels)
    throw inputError(
      "Choose images up to 32 megapixels. Resize this image first.",
    );
  return { type, width, height, orientation };
}
export function imageOrientationMatrix(orientation, width, height) {
  return (
    {
      1: [1, 0, 0, 1, 0, 0],
      2: [-1, 0, 0, 1, width, 0],
      3: [-1, 0, 0, -1, width, height],
      4: [1, 0, 0, -1, 0, height],
      5: [0, -1, -1, 0, height, width],
      6: [0, -1, 1, 0, 0, width],
      7: [0, 1, 1, 0, 0, 0],
      8: [0, 1, -1, 0, height, 0],
    }[orientation] || [1, 0, 0, 1, 0, 0]
  );
}
