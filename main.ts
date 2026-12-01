// boost-x-daily-20261201-0600 — entry program (Node 22, standard library only).
//
// The entry is the four X posts themselves: quotes (or direct replies) of four
// different @makefunai posts, all from one public account, each carrying
// make.fun / @makefunai and the play code in its own words. This program does
// not score anything — the house reads POSTS.json from the repository and the
// posts' reposts, quotes and likes from X. All the program has to do is hand
// POSTS.json over to the output directory, byte for byte, and exit 0.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Where the repository lives when the grader runs, and where it wants output.
const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The file this entry hands over: the list of the four X posts' addresses.
const POSTS_FILE = 'POSTS.json';

// Read POSTS.json, confirm it really is the list form the house expects
// ({"posts": [...]}), then write the very same bytes out. The parse is only
// a sanity check — the output is the original text, never a re-print, so the
// two runs of the entry always write identical bytes.
function handOverPosts(): void {
  mkdirSync(OUTPUT_DIR, { recursive: true });

  const sourcePath = join(BOT_DIR, POSTS_FILE);
  const targetPath = join(OUTPUT_DIR, POSTS_FILE);

  let raw: string;
  try {
    raw = readFileSync(sourcePath, 'utf8');
  } catch (err) {
    console.error(`cannot read ${sourcePath}: ${(err as Error).message}`);
    process.exit(1);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    console.error(`${POSTS_FILE} is not valid JSON: ${(err as Error).message}`);
    process.exit(1);
  }

  const posts = (parsed as { posts?: unknown }).posts;
  if (!Array.isArray(posts) || posts.length === 0 || posts.length > 4) {
    console.error(`${POSTS_FILE} must list 1 to 4 post addresses under "posts"`);
    process.exit(1);
  }

  // Each item must be a plain address string: a placeholder or a mistyped
  // entry is caught here, before the house ever sees it.
  for (const item of posts) {
    if (typeof item !== 'string' || item.length === 0) {
      console.error(`${POSTS_FILE}: every post address must be a non-empty string`);
      process.exit(1);
    }
  }

  writeFileSync(targetPath, raw, 'utf8');
}

handOverPosts();
