#!/usr/bin/env node
import * as fs from "node:fs";

/** Parameter names commonly used to pass a redirect target. */
export const REDIRECT_KEYS = new Set([
  "next", "redirect", "redirect_to", "redirect_uri", "redirecturl", "url", "return", "returnto",
  "return_to", "returnurl", "callback", "continue", "dest", "destination", "goto", "target", "to",
]);

/** Parameter names that often switch on debug or privileged behaviour. */
export const DEBUG_KEYS = new Set(["debug", "trace", "test", "admin", "dev", "verbose", "internal"]);

export interface Result {
  url: string;
  tags: string[];
}

/**
 * Returns true when a redirect value would send the user to another site:
 * an absolute URL on a different host, a protocol-relative URL ("//evil"),
 * backslash tricks ("/\evil") or a script scheme.
 */
export function isExternalTarget(value: string, currentHost: string): boolean {
  const v = value.trim();
  if (/^(javascript|data|vbscript):/i.test(v)) return true;
  if (/^[\\/]{2}/.test(v) || /^\/\\/.test(v)) return true;
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(v)) {
    try {
      return new URL(v).hostname.toLowerCase() !== currentHost.toLowerCase();
    } catch {
      return true;
    }
  }
  return false;
}

export function analyze(urlStr: string): Result {
  let url: URL;
  try {
    url = new URL(urlStr);
  } catch {
    return { url: urlStr, tags: ["invalid-url"] };
  }

  const tags: string[] = [];
  for (const [rawKey, value] of url.searchParams) {
    const key = rawKey.toLowerCase();
    if (REDIRECT_KEYS.has(key) && value) {
      tags.push(isExternalTarget(value, url.hostname) ? `open-redirect:${rawKey}` : `redirect:${rawKey}`);
    }
    if (DEBUG_KEYS.has(key)) {
      tags.push(`debug:${rawKey}`);
    }
  }
  if (/(^|\/)admin(\/|$)/i.test(url.pathname)) {
    tags.push("admin-path");
  }
  return { url: urlStr, tags };
}

function parseArgs(argv: string[]): { input: string; json: boolean; help: boolean } {
  let input = "urls.txt";
  let json = false;
  let help = false;

  for (let i = 0; i < argv.length; i++) {
    switch (argv[i]) {
      case "--input":
      case "-i":
        if (!argv[i + 1] || argv[i + 1].startsWith("-")) {
          throw new Error(`${argv[i]} needs a file path`);
        }
        input = argv[++i];
        break;
      case "--json":
        json = true;
        break;
      case "--help":
      case "-h":
        help = true;
        break;
      default:
        throw new Error(`unknown argument: ${argv[i]}`);
    }
  }
  return { input, json, help };
}

function main(): number {
  let args: ReturnType<typeof parseArgs>;
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`error: ${(err as Error).message}`);
    console.error("usage: param-tracer [--input FILE] [--json]");
    return 2;
  }
  if (args.help) {
    console.log("usage: param-tracer [--input FILE] [--json]");
    console.log("  --input, -i  file with one URL per line (default: urls.txt)");
    console.log("  --json       print results as JSON");
    console.log("  --help, -h   show this help");
    return 0;
  }
  let raw: string;
  try {
    raw = fs.readFileSync(args.input, "utf-8");
  } catch (err) {
    console.error(`error: cannot read ${args.input}: ${(err as Error).message}`);
    return 2;
  }

  const results = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .map(analyze);

  if (args.json) {
    console.log(JSON.stringify(results, null, 2));
  } else {
    for (const r of results) {
      console.log(`${r.tags.length ? "FLAGGED" : "ok     "}  ${r.url}${r.tags.length ? `  [${r.tags.join(", ")}]` : ""}`);
    }
  }
  return results.some((r) => r.tags.some((t) => t.startsWith("open-redirect"))) ? 1 : 0;
}

if (require.main === module) {
  process.exitCode = main();
}
