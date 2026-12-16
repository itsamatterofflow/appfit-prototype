// Decode a Figma .fig canvas (fig-kiwi container) into JSON.
import fs from 'node:fs';
import zlib from 'node:zlib';
import { decompress as zstd } from 'fzstd';
import { decodeBinarySchema, compileSchema } from 'kiwi-schema';

const [, , input, output] = process.argv;
const buf = fs.readFileSync(input);
const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
let off = 12; // 8-byte "fig-kiwi" magic + uint32 version
const chunks = [];
while (off < buf.length) {
  const len = view.getUint32(off, true);
  off += 4;
  chunks.push(buf.subarray(off, off + len));
  off += len;
}
const inflate = (c) =>
  c[0] === 0x28 && c[1] === 0xb5 && c[2] === 0x2f && c[3] === 0xfd
    ? Buffer.from(zstd(c))
    : zlib.inflateRawSync(c);
const schema = compileSchema(decodeBinarySchema(inflate(chunks[0])));
const msg = schema.decodeMessage(inflate(chunks[1]));
fs.writeFileSync(
  output,
  JSON.stringify(msg, (k, v) =>
    v instanceof Uint8Array
      ? k === 'bytes'
        ? Buffer.from(v).toString('base64')
        : v.length === 20
          ? Buffer.from(v).toString('hex')
          : `bytes(${v.length})`
      : typeof v === 'bigint'
        ? Number(v)
        : v,
  ),
);
console.log('chunks', chunks.length, 'nodes', msg.nodeChanges?.length, 'blobs', msg.blobs?.length);
