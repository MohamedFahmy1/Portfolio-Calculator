import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";

export async function readPassword(label: string, variable: string) {
  const configuredPassword = process.env[variable];
  if (configuredPassword) {
    return configuredPassword;
  }

  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    throw new Error(`Run this command in a terminal or provide ${variable}.`);
  }

  const output = new Writable({
    write(_chunk, _encoding, callback) {
      callback();
    },
  });
  const reader = createInterface({ input: process.stdin, output, terminal: true, historySize: 0 });
  const cancelled = new AbortController();
  reader.once("SIGINT", () => cancelled.abort());
  reader.once("close", () => cancelled.abort());
  process.stdout.write(`${label}: `);

  try {
    return await reader.question("", { signal: cancelled.signal });
  } finally {
    reader.close();
    process.stdout.write("\n");
  }
}
