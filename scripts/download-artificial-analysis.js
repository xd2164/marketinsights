/**
 * Sketch: Download data from Artificial Analysis API
 * Docs: https://artificialanalysis.ai/documentation
 *
 * Usage (pick one):
 *   node scripts/download-artificial-analysis.js YOUR_API_KEY
 *   # or with .env: node scripts/download-artificial-analysis.js
 *   # or: ARTIFICIAL_ANALYSIS_API_KEY=your-key node scripts/download-artificial-analysis.js
 *
 * Saves JSON to data/artificial-analysis/ (create dir if needed).
 */

import "dotenv/config";
import axios from "axios";
import { writeFile, mkdir } from "fs/promises";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const BASE_URL = "https://artificialanalysis.ai/api/v2";
const OUT_DIR = join(__dirname, "..", "data", "artificial-analysis");

const ENDPOINTS = [
  { path: "/data/llms/models", name: "llms-models" },
  { path: "/data/media/text-to-image", name: "text-to-image" },
  { path: "/data/media/image-editing", name: "image-editing" },
  { path: "/data/media/text-to-speech", name: "text-to-speech" },
  { path: "/data/media/text-to-video", name: "text-to-video" },
  { path: "/data/media/image-to-video", name: "image-to-video" },
];

async function download(endpoint, apiKey) {
  const url = `${BASE_URL}${endpoint.path}`;
  const res = await axios.get(url, {
    headers: { "x-api-key": apiKey },
    timeout: 30000,
  });
  return res.data;
}

async function main() {
  const apiKey = process.argv[2] || process.env.ARTIFICIAL_ANALYSIS_API_KEY;
  if (!apiKey) {
    console.error("Missing API key. Use: node scripts/download-artificial-analysis.js YOUR_API_KEY");
    process.exit(1);
  }

  await mkdir(OUT_DIR, { recursive: true });
  console.log("Downloading Artificial Analysis data to:", OUT_DIR);

  for (const ep of ENDPOINTS) {
    try {
      const data = await download(ep, apiKey);
      const outPath = join(OUT_DIR, `${ep.name}.json`);
      await writeFile(outPath, JSON.stringify(data, null, 2), "utf8");
      const count = Array.isArray(data?.data) ? data.data.length : "—";
      console.log(`  ✓ ${ep.name}.json (${count} items)`);
    } catch (err) {
      const msg = err.response?.data?.error ?? err.message;
      const status = err.response?.status;
      console.error(`  ✗ ${ep.name}: ${status ?? ""} ${msg}`);
    }
  }

  console.log("Done.");
}

main();
