/**
 * Olvido browser sidecar — length-prefixed JSON-RPC 2.0 on stdio.
 * Charter Part G: no network except broker domains (enforced per-recipe in Week 3+).
 */

import { stdin, stdout } from "node:process";

import { dispatch } from "./handlers.js";
import {
  encodeFrame,
  JsonRpcRequestSchema,
  readFrame,
} from "./protocol.js";

async function readExact(n: number): Promise<Buffer> {
  const chunks: Buffer[] = [];
  let read = 0;
  while (read < n) {
    const chunk = await new Promise<Buffer>((resolve, reject) => {
      const onReadable = (): void => {
        const buf = stdin.read(n - read);
        if (buf) {
          stdin.off("readable", onReadable);
          resolve(buf);
        }
      };
      stdin.on("readable", onReadable);
      stdin.on("end", () => reject(new Error("stdin closed")));
      stdin.on("error", reject);
      onReadable();
    });
    chunks.push(chunk);
    read += chunk.length;
  }
  return Buffer.concat(chunks, read);
}

async function writeFrame(body: Buffer): Promise<void> {
  const frame = encodeFrame(body);
  await new Promise<void>((resolve, reject) => {
    stdout.write(frame, (err) => (err ? reject(err) : resolve()));
  });
}

async function main(): Promise<void> {
  stdin.resume();
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const frame = await readFrame(readExact);
    const parsed = JsonRpcRequestSchema.safeParse(JSON.parse(frame.toString("utf8")));
    if (!parsed.success) {
      const errBody = JSON.stringify({
        jsonrpc: "2.0",
        id: 0,
        error: { code: -32700, message: "parse error" },
      });
      await writeFrame(Buffer.from(errBody, "utf8"));
      continue;
    }
    const req = parsed.data;
    const response = await dispatch(req.id, req.method, req.params);
    await writeFrame(Buffer.from(JSON.stringify(response), "utf8"));
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
