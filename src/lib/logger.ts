import pino from "pino";

/** JSON lines on stdout, which is what Vercel collects. */
export const logger = pino({
  level: process.env.LOG_LEVEL ?? "info",
  base: { service: "web" },
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: { level: (label) => ({ level: label }) },
  redact: ["password", "accessToken", "authorization"],
});

export const CORRELATION_HEADER = "x-correlation-id";
