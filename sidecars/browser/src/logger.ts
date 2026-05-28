import pino from "pino";

/** Stdout is reserved for length-prefixed JSON-RPC; all logs go to stderr. */
export const log = pino(
  {
    name: "olvido-browser",
    level: process.env.LOG_LEVEL ?? "warn",
  },
  pino.destination({ fd: 2, sync: true }),
);
