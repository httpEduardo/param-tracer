import * as fs from "fs";
import { URL } from "url";

const REDIRECT_KEYS = ["next", "redirect", "url", "return", "callback"];
const DEBUG_KEYS = ["debug", "trace", "test", "admin"];

function parseArgs(argv: string[]): { input: string } {
  const idx = argv.indexOf("--input");
  if (idx !== -1 && argv[idx + 1]) {
    return { input: argv[idx + 1] };
  }
  return { input: "urls.txt" };
}

function analyze(urlStr: string): string[] {
  const tags: string[] = [];
  let url: URL;
  try {
    url = new URL(urlStr);
  } catch {
    return ["invalid"];
  }

  for (const key of REDIRECT_KEYS) {
    const value = url.searchParams.get(key);
    if (value) {
      if (value.startsWith("http://") || value.startsWith("https://")) {
        tags.push(`open-redirect:${key}`);
      } else {
        tags.push(`redirect:${key}`);
      }
    }
  }

  for (const key of DEBUG_KEYS) {
    if (url.searchParams.has(key)) {
      tags.push(`debug:${key}`);
    }
  }

  if (url.pathname.includes("/admin")) {
    tags.push("admin-path");
  }

  return tags.length ? tags : ["ok"];
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const raw = fs.readFileSync(args.input, "utf-8");
  const lines = raw.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);

  for (const line of lines) {
    const tags = analyze(line);
    console.log(`${line} -> ${tags.join(", ")}`);
  }
}

main();
