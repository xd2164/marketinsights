import express from 'express';
import { readFile } from 'fs/promises';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, '..', '..', 'data', 'artificial-analysis');

const FILES = [
  'llms-models',
  'text-to-image',
  'image-editing',
  'text-to-speech',
  'text-to-video',
  'image-to-video',
];

const router = express.Router();

async function loadJson(name) {
  const path = join(DATA_DIR, `${name}.json`);
  try {
    const raw = await readFile(path, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    return null;
  }
}

router.get('/datasets', (req, res) => {
  res.json({ datasets: FILES });
});

router.get('/:dataset', async (req, res) => {
  const name = req.params.dataset;
  if (!FILES.includes(name)) {
    return res.status(404).json({ error: 'Unknown dataset', allowed: FILES });
  }
  const data = await loadJson(name);
  if (data == null) {
    return res.status(404).json({ error: 'Data not found. Run the download script first.' });
  }
  res.json(data);
});

export default router;
