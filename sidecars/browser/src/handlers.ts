import { z } from "zod";

import * as browser from "./browser.js";
import { rpcError, rpcResult, type JsonRpcResponse } from "./protocol.js";

const GotoParams = z.object({
  url: z.string().url(),
});

export async function dispatch(
  id: number,
  method: string,
  params: unknown,
): Promise<JsonRpcResponse> {
  try {
    switch (method) {
      case "ping":
        return rpcResult(id, { pong: true });

      case "browser_start":
        await browser.startBrowser();
        return rpcResult(id, { started: true });

      case "browser_stop":
        await browser.stopBrowser();
        return rpcResult(id, { stopped: true });

      case "goto": {
        const { url } = GotoParams.parse(params ?? {});
        await browser.startBrowser();
        const finalUrl = await browser.goto(url);
        return rpcResult(id, { final_url: finalUrl });
      }

      default:
        return rpcError(id, -32601, `method not found: ${method}`);
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return rpcError(id, -32000, message);
  }
}
