export type ImageType = "png" | "jpg" | "webp" | "gif" | "ico";
export interface ImageInfo { type: ImageType; width?: number; height?: number }

/** 파일 시그니처(매직 바이트)로 실제 형식을 판별하고 가능하면 크기를 읽는다. 확장자는 믿지 않는다. */
export function sniffImage(b: Buffer): ImageInfo | null {
  if (b.length < 16) return null;

  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return { type: "png", width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  }

  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const marker = b[i + 1]!;
      if (marker === 0xff) { i++; continue; }
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { type: "jpg", height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7) };
      }
      i += 2 + b.readUInt16BE(i + 2);
    }
    return { type: "jpg" };
  }

  if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") {
    const chunk = b.toString("ascii", 12, 16);
    if (chunk === "VP8X") return { type: "webp", width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) };
    if (chunk === "VP8 ") return { type: "webp", width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
    if (chunk === "VP8L") {
      const b0 = b[21]!, b1 = b[22]!, b2 = b[23]!, b3 = b[24]!;
      return { type: "webp", width: 1 + (((b1 & 0x3f) << 8) | b0), height: 1 + (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6)) };
    }
    return { type: "webp" };
  }

  if (b.toString("ascii", 0, 4) === "GIF8") return { type: "gif", width: b.readUInt16LE(6), height: b.readUInt16LE(8) };

  if (b[0] === 0 && b[1] === 0 && b[2] === 1 && b[3] === 0 && b.readUInt16LE(4) > 0) {
    return { type: "ico", width: b[6] || 256, height: b[7] || 256 };
  }
  return null;
}
