import { z } from "zod";

export const JsonRpcRequestSchema = z.object({
  jsonrpc: z.literal("2.0"),
  id: z.number().int().nonnegative(),
  method: z.string().min(1),
  params: z.unknown().optional(),
});

export type JsonRpcRequest = z.infer<typeof JsonRpcRequestSchema>;

export interface JsonRpcResponse {
  jsonrpc: "2.0";
  id: number;
  result?: unknown;
  error?: { code: number; message: string };
}

export function rpcResult(id: number, result: unknown): JsonRpcResponse {
  return { jsonrpc: "2.0", id, result };
}

export function rpcError(id: number, code: number, message: string): JsonRpcResponse {
  return { jsonrpc: "2.0", id, error: { code, message } };
}

/** Read one length-prefixed JSON frame from stdin. */
export async function readFrame(
  readExact: (n: number) => Promise<Buffer>,
): Promise<Buffer> {
  const lenBuf = await readExact(4);
  const len = lenBuf.readUInt32BE(0);
  if (len === 0 || len > 16 * 1024 * 1024) {
    throw new Error(`invalid frame length: ${len}`);
  }
  return readExact(len);
}

export function encodeFrame(payload: Uint8Array): Buffer {
  const header = Buffer.alloc(4);
  header.writeUInt32BE(payload.length, 0);
  return Buffer.concat([header, payload]);
}
