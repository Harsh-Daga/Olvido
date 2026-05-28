import { describe, expect, it } from "vitest";

import { encodeFrame, readFrame } from "./protocol.js";

describe("encodeFrame", () => {
  it("prefixes body with big-endian length", () => {
    const body = Buffer.from('{"jsonrpc":"2.0"}', "utf8");
    const frame = encodeFrame(body);
    expect(frame.readUInt32BE(0)).toBe(body.length);
    expect(frame.subarray(4).equals(body)).toBe(true);
  });

  it("round-trips with readFrame", async () => {
    const body = Buffer.from('{"jsonrpc":"2.0","id":1,"result":{"pong":true}}', "utf8");
    const frame = encodeFrame(body);
    let offset = 0;
    const readExact = async (n: number): Promise<Buffer> => {
      const slice = frame.subarray(offset, offset + n);
      offset += n;
      return slice;
    };
    const decoded = await readFrame(readExact);
    expect(decoded.equals(body)).toBe(true);
  });
});
