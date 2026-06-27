// Read intrinsic pixel dimensions from a PNG buffer via the IHDR chunk.
const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

export function readPngSize(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 24 || !buffer.subarray(0, 8).equals(PNG_SIG))
    throw new Error("not a PNG buffer");
  // bytes 8-15 = IHDR length+type; width @16, height @20 (big-endian uint32)
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}
