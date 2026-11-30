// A working entry for a make.fun video-on-X bounty (Node 22, standard library only): it copies POST.json from the
// repository root to /output/POST.json, where the gate reads it.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const SRC = join(BOT_DIR, 'POST.json');
const DST = join(OUTPUT_DIR, 'POST.json');

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  // Refuse early if the repository's POST.json is not the object the gate reads,
  // rather than copying bytes that would be rejected later.
  const post = JSON.parse(readFileSync(SRC, 'utf8')) as { url?: unknown };
  if (typeof post?.url !== 'string' || !post.url.startsWith('https://x.com/')) {
    throw new Error('POST.json must hold {"url": "https://x.com/<handle>/status/<id>"}');
  }
  copyFileSync(SRC, DST);
} catch (err) {
  console.error(`POST.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}