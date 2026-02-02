/**
 * Reads data/artificial-analysis/*.json and writes a single HTML file
 * with data embedded so it works when opened locally (no server).
 */
import { readFile, writeFile } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const dataDir = join(root, 'data', 'artificial-analysis');
const outPath = join(root, 'public', 'artificial-analysis-dashboard-standalone.html');

const names = ['llms-models', 'text-to-image', 'image-editing', 'text-to-speech', 'text-to-video', 'image-to-video'];

const htmlTemplate = (dataJson) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Artificial Analysis Dashboard</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; background: #f8fafc; color: #1e293b; line-height: 1.5; padding: 1.5rem; }
    .container { max-width: 1200px; margin: 0 auto; }
    header { margin-bottom: 1.5rem; }
    header h1 { font-size: 1.75rem; font-weight: 700; margin-bottom: 0.25rem; }
    header p { color: #64748b; font-size: 0.95rem; }
    header a { color: #6366f1; text-decoration: none; }
    header a:hover { text-decoration: underline; }
    .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 1rem; margin-bottom: 1.5rem; }
    .stat-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 1rem 1.25rem; text-align: center; }
    .stat-value { display: block; font-size: 1.5rem; font-weight: 800; color: #6366f1; }
    .stat-label { font-size: 0.8rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.03em; }
    .tabs { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1rem; padding-bottom: 0.75rem; border-bottom: 1px solid #e2e8f0; }
    .tabs button { padding: 0.5rem 1rem; font-size: 0.9rem; font-weight: 500; color: #64748b; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; cursor: pointer; }
    .tabs button:hover { color: #6366f1; border-color: #6366f1; }
    .tabs button.active { color: #fff; background: #6366f1; border-color: #6366f1; }
    .content { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.5rem; overflow-x: auto; }
    .content h2 { font-size: 1.1rem; color: #64748b; margin-bottom: 1rem; }
    table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
    th, td { padding: 0.6rem 0.75rem; text-align: left; border-bottom: 1px solid #e2e8f0; }
    th { font-weight: 600; color: #64748b; text-transform: uppercase; font-size: 0.75rem; letter-spacing: 0.04em; }
    tr:hover { background: #f8fafc; }
    .loading, .error { padding: 2rem; text-align: center; color: #64748b; }
    .error { color: #b91c1c; }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>Artificial Analysis</h1>
      <p>Model benchmarks from <a href="https://artificialanalysis.ai/" target="_blank" rel="noopener">artificialanalysis.ai</a> (data saved locally, no server needed)</p>
    </header>
    <div class="stats" id="stats"></div>
    <nav class="tabs" id="tabs"></nav>
    <div class="content" id="content"></div>
  </div>
  <script>
    window.AA_DATA = ${dataJson};
  </script>
  <script>
    const datasets = ['llms-models', 'text-to-image', 'image-editing', 'text-to-speech', 'text-to-video', 'image-to-video'];
    const labels = { 'llms-models': 'LLMs', 'text-to-image': 'Text-to-Image', 'image-editing': 'Image Editing', 'text-to-speech': 'Text-to-Speech', 'text-to-video': 'Text-to-Video', 'image-to-video': 'Image-to-Video' };
    const data = window.AA_DATA || {};
    let activeTab = 'llms-models';

    function esc(s) {
      if (s == null) return '';
      const div = document.createElement('div');
      div.textContent = s;
      return div.innerHTML;
    }
    function num(n) {
      if (n == null) return '—';
      if (typeof n === 'number') return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
      return String(n);
    }

    function render() {
      const llms = data['llms-models']?.data ?? [];
      document.getElementById('stats').innerHTML = '<div class="stat-card"><span class="stat-value">' + llms.length + '</span><span class="stat-label">LLM models</span></div><div class="stat-card"><span class="stat-value">' + ((data['text-to-image']?.data ?? []).length) + '</span><span class="stat-label">Text-to-image</span></div><div class="stat-card"><span class="stat-value">' + ((data['text-to-video']?.data ?? []).length) + '</span><span class="stat-label">Text-to-video</span></div>';

      document.getElementById('tabs').innerHTML = datasets.map(function(id) {
        var count = (data[id]?.data ?? []).length;
        return '<button type="button" class="' + (id === activeTab ? 'active' : '') + '" data-tab="' + id + '">' + labels[id] + ' (' + count + ')</button>';
      }).join('');

      document.getElementById('tabs').querySelectorAll('button').forEach(function(btn) {
        btn.addEventListener('click', function() { activeTab = btn.dataset.tab; render(); });
      });

      var list = data[activeTab]?.data ?? [];
      if (activeTab === 'llms-models') {
        var rows = list.slice(0, 50).map(function(m, i) {
          return '<tr><td>' + (i + 1) + '</td><td><strong>' + esc(m.name) + '</strong></td><td>' + esc(m.model_creator?.name) + '</td><td>' + num(m.evaluations?.artificial_analysis_intelligence_index) + '</td><td>' + num(m.evaluations?.artificial_analysis_coding_index) + '</td><td>' + num(m.evaluations?.artificial_analysis_math_index) + '</td><td>$' + num(m.pricing?.price_1m_output_tokens) + '</td><td>' + num(m.median_output_tokens_per_second) + '</td></tr>';
        }).join('');
        document.getElementById('content').innerHTML = '<h2>LLM models (top 50)</h2><table><thead><tr><th>#</th><th>Model</th><th>Creator</th><th>Intelligence</th><th>Coding</th><th>Math</th><th>Output $/1M</th><th>Speed (tok/s)</th></tr></thead><tbody>' + rows + '</tbody></table>';
      } else {
        var rows = list.slice(0, 30).map(function(m) {
          return '<tr><td>' + (m.rank ?? '—') + '</td><td><strong>' + esc(m.name) + '</strong></td><td>' + esc(m.model_creator?.name) + '</td><td>' + num(m.elo) + '</td><td>' + esc(m.ci95) + '</td><td>' + num(m.appearances) + '</td><td>' + esc(m.release_date) + '</td></tr>';
        }).join('');
        document.getElementById('content').innerHTML = '<h2>' + list.length + ' models</h2><table><thead><tr><th>Rank</th><th>Model</th><th>Creator</th><th>ELO</th><th>CI 95%</th><th>Appearances</th><th>Release</th></tr></thead><tbody>' + rows + '</tbody></table>';
      }
    }

    render();
  </script>
</body>
</html>
`;

async function main() {
  const data = {};
  for (const name of names) {
    try {
      const raw = await readFile(join(dataDir, name + '.json'), 'utf8');
      data[name] = JSON.parse(raw);
    } catch (err) {
      console.warn('Skip ' + name + ': ' + err.message);
    }
  }
  let dataJson = JSON.stringify(data);
  dataJson = dataJson.replace(/<\/script/gi, '<\\/script');
  await writeFile(outPath, htmlTemplate(dataJson), 'utf8');
  console.log('Wrote:', outPath);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
