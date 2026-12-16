/**
 * Downloads sample media into public/seed/ so the seed data uses LOCAL files
 * that always load (no dependence on third-party links after this runs).
 *
 * Place at: prisma/download-media.ts
 * Run from your project root:  npx tsx prisma/download-media.ts
 *
 * Safe to re-run: files that already exist are skipped.
 */
import { mkdir, writeFile, stat } from "node:fs/promises";
import path from "node:path";

const OUT = path.join(process.cwd(), "public", "seed");

// Keep these counts in sync with CONFIG.media in seed.ts
const IMAGES = 40;
const COVERS = 12;
const AVATARS_PER_GENDER = 15;

type Job = { url: string; file: string; kind: "image" | "video" };
const jobs: Job[] = [];

for (let i = 1; i <= IMAGES; i++) {
  const h = [720, 1080, 1350][i % 3];
  jobs.push({
    url: `https://picsum.photos/seed/odin-post-${i}/1080/${h}`,
    file: `images/img-${i}.jpg`,
    kind: "image"
  });
}
for (let i = 1; i <= COVERS; i++) {
  jobs.push({
    url: `https://picsum.photos/seed/odin-cover-${i}/1500/500`,
    file: `covers/cover-${i}.jpg`,
    kind: "image"
  });
}
for (let i = 1; i <= AVATARS_PER_GENDER; i++) {
  jobs.push({
    url: `https://randomuser.me/api/portraits/men/${i}.jpg`,
    file: `avatars/men-${i}.jpg`,
    kind: "image"
  });
  jobs.push({
    url: `https://randomuser.me/api/portraits/women/${i}.jpg`,
    file: `avatars/women-${i}.jpg`,
    kind: "image"
  });
}

// Small clips (~1-3 MB each). Primary + fallback mirrors per file.
const VIDEO_SOURCES: string[][] = [
  [
    "https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4",
    "https://samplelib.com/lib/preview/mp4/sample-5s.mp4"
  ],
  [
    "https://test-videos.co.uk/vids/jellyfish/mp4/h264/360/Jellyfish_360_10s_1MB.mp4",
    "https://samplelib.com/lib/preview/mp4/sample-10s.mp4"
  ],
  [
    "https://test-videos.co.uk/vids/sintel/mp4/h264/360/Sintel_360_10s_1MB.mp4",
    "https://samplelib.com/lib/preview/mp4/sample-15s.mp4"
  ],
  [
    "https://samplelib.com/lib/preview/mp4/sample-20s.mp4",
    "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
  ],
  [
    "https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/720/Big_Buck_Bunny_720_10s_2MB.mp4",
    "https://samplelib.com/lib/preview/mp4/sample-30s.mp4"
  ],
  [
    "https://www.w3schools.com/html/mov_bbb.mp4",
    "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
  ]
];

const exists = (p: string) =>
  stat(p).then(
    () => true,
    () => false
  );

async function download(urls: string[], file: string, kind: "image" | "video") {
  const dest = path.join(OUT, file);
  if (await exists(dest)) return "skipped";
  await mkdir(path.dirname(dest), { recursive: true });

  let lastErr = "";
  for (const url of urls) {
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const res = await fetch(url, {
          redirect: "follow",
          headers: { "User-Agent": "Mozilla/5.0 (seed-script)" }
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const type = res.headers.get("content-type") ?? "";
        if (!type.startsWith(kind))
          throw new Error(`unexpected content-type "${type}"`);
        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.length < 1000) throw new Error("file suspiciously small");
        await writeFile(dest, buf);
        return "ok";
      } catch (e) {
        lastErr = `${url} -> ${(e as Error).message}`;
        await new Promise((r) => setTimeout(r, 500 * attempt));
      }
    }
  }
  throw new Error(lastErr);
}

async function main() {
  const all = [
    ...jobs.map((j) => ({ urls: [j.url], file: j.file, kind: j.kind })),
    ...VIDEO_SOURCES.map((urls, i) => ({
      urls,
      file: `videos/video-${i + 1}.mp4`,
      kind: "video" as const
    }))
  ];

  let ok = 0,
    skipped = 0;
  const failed: string[] = [];

  // modest concurrency so free services don't rate-limit us
  const queue = [...all];
  const worker = async () => {
    while (queue.length) {
      const job = queue.shift()!;
      try {
        const r = await download(job.urls, job.file, job.kind);
        r === "ok" ? ok++ : skipped++;
        process.stdout.write(r === "ok" ? "." : "-");
      } catch (e) {
        failed.push(`${job.file}: ${(e as Error).message}`);
        process.stdout.write("x");
      }
    }
  };
  await Promise.all(Array.from({ length: 4 }, worker));

  console.log(
    `\n\nDownloaded: ${ok}  Skipped (already there): ${skipped}  Failed: ${failed.length}`
  );
  if (failed.length) {
    console.log("\nFailed files:");
    failed.forEach((f) => console.log("  - " + f));
    console.log(
      "\nRe-run the script to retry, or drop your own files in the same names under public/seed/."
    );
    process.exit(1);
  }
  console.log(`All media saved to ${OUT}`);
}

main();
