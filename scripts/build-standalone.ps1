# Build standalone HTML with embedded data (no Node required)
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$dataDir = Join-Path $root "data\artificial-analysis"
$outPath = Join-Path $root "public\artificial-analysis-dashboard.html"
$names = @("llms-models", "text-to-image", "image-editing", "text-to-speech", "text-to-video", "image-to-video")

# Limit embedded data so the page parses quickly (avoids "Loading..." stuck)
$maxLlms = 25
$maxMedia = 12
$data = [ordered]@{}
foreach ($name in $names) {
    $path = Join-Path $dataDir "$name.json"
    if (Test-Path $path) {
        $obj = Get-Content $path -Raw -Encoding UTF8 | ConvertFrom-Json
        if ($obj.data -is [array] -and $obj.data.Count -gt 0) {
            $cap = if ($name -eq 'llms-models') { $maxLlms } else { $maxMedia }
            $end = [Math]::Min($obj.data.Count, $cap) - 1
            $obj.data = @($obj.data[0..$end])
        }
        $data[$name] = $obj
    }
}
$dataJson = ($data | ConvertTo-Json -Depth 100 -Compress)
$dataBase64 = [Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes($dataJson))

$html = @"
<!DOCTYPE html>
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
    .analysis-view { padding: 0; }
    .analysis-view .pillar { margin-bottom: 2rem; padding-bottom: 1.5rem; border-bottom: 1px solid #e2e8f0; }
    .analysis-view .pillar:last-of-type { border-bottom: none; }
    .analysis-view h2 { font-size: 1.25rem; color: #334155; margin-bottom: 0.5rem; }
    .analysis-view .pillar p { margin-bottom: 0.75rem; color: #475569; font-size: 0.95rem; }
    .analysis-view .caveat { font-size: 0.85rem; color: #64748b; font-style: italic; margin-top: 0.75rem; }
    .analysis-view .caveat-list { margin-top: 0.75rem; padding-left: 1.25rem; font-size: 0.9rem; color: #475569; }
    .analysis-view .caveat-list li { margin-bottom: 0.5rem; }
    .analysis-intro { margin-bottom: 1.5rem; padding: 1rem; background: #f1f5f9; border-radius: 8px; font-size: 0.95rem; color: #475569; }
    .original-dataset { margin-top: 0.75rem; font-size: 0.85rem; color: #64748b; }
    .original-dataset a { color: #6366f1; }
    .original-dataset code { background: #f1f5f9; padding: 0.15rem 0.4rem; border-radius: 4px; font-size: 0.8rem; }
    .standalone-banner { background: #6366f1; color: white; padding: 0.6rem 1rem; border-radius: 8px; margin-bottom: 1rem; font-weight: 600; font-size: 0.95rem; text-align: center; }
    .data-section { margin-bottom: 2rem; padding-bottom: 1.5rem; border-bottom: 1px solid #e2e8f0; }
    .data-section:last-of-type { border-bottom: none; }
    .no-data-msg { background: #fef2f2; color: #b91c1c; padding: 1.5rem; border-radius: 8px; margin: 1rem 0; font-weight: 500; }
    .analysis-filters { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 1.5rem; padding: 1rem; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; }
    .analysis-filters label { display: block; font-size: 0.8rem; font-weight: 600; color: #64748b; margin-bottom: 0.35rem; }
    .analysis-filters select { width: 100%; padding: 0.5rem; border: 1px solid #e2e8f0; border-radius: 6px; font-size: 0.9rem; }
  </style>
</head>
<body>
  <div class="container" id="dashboard-container">
    <div class="standalone-banner">All data below — embedded, no server. (First 25 LLMs, 12 per media.)</div>
    <header>
      <h1>Artificial Analysis</h1>
      <p>Model benchmarks from <a href="https://artificialanalysis.ai/" target="_blank" rel="noopener">artificialanalysis.ai</a> — data saved locally, no server needed.</p>
      <p class="original-dataset"><strong>Original dataset:</strong> <a href="https://artificialanalysis.ai/documentation" target="_blank" rel="noopener">API docs</a> — Local copy: <code>data/artificial-analysis/</code> (llms-models.json, text-to-image.json, image-editing.json, text-to-speech.json, text-to-video.json, image-to-video.json)</p>
    </header>
    <div class="stats" id="stats"></div>
    <nav class="tabs" id="tabs"></nav>
    <div class="content" id="content"><p style="padding:1rem;color:#64748b;">Loading data...</p></div>
  </div>
  <script type="application/json" id="aa-data">$dataBase64</script>
  <script>
    var data = {};
    var datasets = ['llms-models', 'text-to-image', 'image-editing', 'text-to-speech', 'text-to-video', 'image-to-video'];
    var tabIds = datasets.concat(['strategic-analysis']);
    var labels = { 'llms-models': 'LLMs', 'text-to-image': 'Text-to-Image', 'image-editing': 'Image Editing', 'text-to-speech': 'Text-to-Speech', 'text-to-video': 'Text-to-Video', 'image-to-video': 'Image-to-Video', 'strategic-analysis': 'Strategic Analysis' };
    var activeTab = 'llms-models';

    function esc(s) {
      if (s == null) return '';
      var div = document.createElement('div');
      div.textContent = s;
      return div.innerHTML;
    }
    function num(n) {
      if (n == null) return '-';
      if (typeof n === 'number') return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
      return String(n);
    }

    window.analysisFilters = window.analysisFilters || { p1: 'all', p2: 'all', p3: 'all' };

    function getAnalysisHtml() {
      var f = window.analysisFilters;
      var llms = (data['llms-models'] && data['llms-models'].data) ? data['llms-models'].data : [];
      var modalityNames = { 'llms-models': 'LLM', 'text-to-image': 'Text-to-Image', 'image-editing': 'Image Edit', 'text-to-speech': 'Speech', 'text-to-video': 'Text-to-Video', 'image-to-video': 'Image-to-Video' };
      var hyperscalerNames = ['OpenAI', 'Google', 'Microsoft', 'Meta', 'Amazon', 'Anthropic', 'Apple', 'Nvidia'];
      var segmentToModalities = { 'all': ['llms-models', 'text-to-image', 'image-editing', 'text-to-speech', 'text-to-video', 'image-to-video'], 'k12': ['llms-models', 'text-to-speech', 'text-to-image'], 'postsecondary': ['llms-models', 'text-to-video', 'image-editing', 'text-to-image'], 'advising': ['llms-models', 'text-to-speech', 'text-to-video', 'text-to-image'] };
      var creatorCount = {};
      var creatorModalities = {};
      var creatorLatest = {};
      llms.forEach(function(m) {
        var c = (m.model_creator && m.model_creator.name) ? m.model_creator.name : 'Unknown';
        creatorCount[c] = (creatorCount[c] || 0) + 1;
        if (!creatorModalities[c]) creatorModalities[c] = {};
        creatorModalities[c]['llms-models'] = true;
        var rd = m.release_date || '';
        if (rd && (!creatorLatest[c] || rd > creatorLatest[c])) creatorLatest[c] = rd;
      });
      ['text-to-image', 'image-editing', 'text-to-speech', 'text-to-video', 'image-to-video'].forEach(function(ds) {
        var list = (data[ds] && data[ds].data) ? data[ds].data : [];
        list.forEach(function(m) {
          var c = (m.model_creator && m.model_creator.name) ? m.model_creator.name : 'Unknown';
          creatorCount[c] = (creatorCount[c] || 0) + 1;
          if (!creatorModalities[c]) creatorModalities[c] = {};
          creatorModalities[c][ds] = true;
          var rd = m.release_date || '';
          if (rd && (!creatorLatest[c] || rd > creatorLatest[c])) creatorLatest[c] = rd;
        });
      });
      var creators = Object.keys(creatorCount).sort(function(a, b) { return creatorCount[b] - creatorCount[a]; });
      if (f.p1 === 'hyperscalers') creators = creators.filter(function(c) { return hyperscalerNames.some(function(h) { return c.indexOf(h) >= 0; }); });
      if (f.p1 === 'multimodal') creators = creators.filter(function(c) { return Object.keys(creatorModalities[c] || {}).length >= 2; });
      var hyperscalerRows = creators.slice(0, 25).map(function(c) {
        var mods = Object.keys(creatorModalities[c] || {}).length;
        var list = Object.keys(creatorModalities[c] || {}).map(function(k) { return modalityNames[k] || k; }).join(', ');
        return '<tr><td>' + esc(c) + '</td><td>' + creatorCount[c] + '</td><td>' + mods + '</td><td>' + esc(list) + '</td><td>' + esc(creatorLatest[c]) + '</td></tr>';
      }).join('');
      var modsForSegment = segmentToModalities[f.p2] || segmentToModalities['all'];
      var segmentRows = '';
      modsForSegment.forEach(function(ds) {
        var list = (data[ds] && data[ds].data) ? data[ds].data : [];
        var creatorsInSegment = {};
        list.forEach(function(m) {
          var c = (m.model_creator && m.model_creator.name) ? m.model_creator.name : 'Unknown';
          creatorsInSegment[c] = true;
        });
        segmentRows += '<tr><td>' + esc(modalityNames[ds] || ds) + '</td><td>' + list.length + '</td><td>' + Object.keys(creatorsInSegment).length + '</td></tr>';
      });
      var topCoding = llms.filter(function(m) { return m.evaluations && m.evaluations.artificial_analysis_coding_index != null; });
      if (f.p3 === 'coding20') topCoding = topCoding.filter(function(m) { return (m.evaluations.artificial_analysis_coding_index || 0) >= 20; });
      if (f.p3 === 'coding30') topCoding = topCoding.filter(function(m) { return (m.evaluations.artificial_analysis_coding_index || 0) >= 30; });
      if (f.p3 === 'livecode') topCoding = topCoding.filter(function(m) { return m.evaluations && m.evaluations.livecodebench != null; });
      topCoding = topCoding.sort(function(a, b) { return (b.evaluations.artificial_analysis_coding_index || 0) - (a.evaluations.artificial_analysis_coding_index || 0); }).slice(0, 15);
      var capabilityRows = topCoding.map(function(m, i) {
        var ev = m.evaluations || {};
        return '<tr><td>' + (i + 1) + '</td><td>' + esc(m.name) + '</td><td>' + esc(m.model_creator && m.model_creator.name) + '</td><td>' + num(ev.artificial_analysis_coding_index) + '</td><td>' + num(ev.artificial_analysis_math_index) + '</td><td>' + num(ev.livecodebench) + '</td></tr>';
      }).join('');
      var filterUI = '<div class="analysis-filters"><div><label>1. Hyperscaler growth</label><select id="filter-p1" onchange="window.analysisFilters.p1=this.value; document.getElementById(''content'').innerHTML=getAnalysisHtml(); document.getElementById(''filter-p1'').value=window.analysisFilters.p1; document.getElementById(''filter-p2'').value=window.analysisFilters.p2; document.getElementById(''filter-p3'').value=window.analysisFilters.p3;">' +
        '<option value="all"' + (f.p1 === 'all' ? ' selected' : '') + '>All creators</option><option value="hyperscalers"' + (f.p1 === 'hyperscalers' ? ' selected' : '') + '>Hyperscalers only</option><option value="multimodal"' + (f.p1 === 'multimodal' ? ' selected' : '') + '>Multi-modality (2+)</option></select></div>' +
        '<div><label>2. Market segment</label><select id="filter-p2" onchange="window.analysisFilters.p2=this.value; document.getElementById(''content'').innerHTML=getAnalysisHtml(); document.getElementById(''filter-p1'').value=window.analysisFilters.p1; document.getElementById(''filter-p2'').value=window.analysisFilters.p2; document.getElementById(''filter-p3'').value=window.analysisFilters.p3;">' +
        '<option value="all"' + (f.p2 === 'all' ? ' selected' : '') + '>All capabilities</option><option value="k12"' + (f.p2 === 'k12' ? ' selected' : '') + '>K–12-relevant</option><option value="postsecondary"' + (f.p2 === 'postsecondary' ? ' selected' : '') + '>Postsecondary-relevant</option><option value="advising"' + (f.p2 === 'advising' ? ' selected' : '') + '>Advising/Workforce-relevant</option></select></div>' +
        '<div><label>3. Capability acceleration</label><select id="filter-p3" onchange="window.analysisFilters.p3=this.value; document.getElementById(''content'').innerHTML=getAnalysisHtml(); document.getElementById(''filter-p1'').value=window.analysisFilters.p1; document.getElementById(''filter-p2'').value=window.analysisFilters.p2; document.getElementById(''filter-p3'').value=window.analysisFilters.p3;">' +
        '<option value="all"' + (f.p3 === 'all' ? ' selected' : '') + '>All models</option><option value="coding20"' + (f.p3 === 'coding20' ? ' selected' : '') + '>Coding index ≥ 20</option><option value="coding30"' + (f.p3 === 'coding30' ? ' selected' : '') + '>Coding index ≥ 30</option><option value="livecode"' + (f.p3 === 'livecode' ? ' selected' : '') + '>Has LiveCodeBench</option></select></div></div>';
      return '<div class="analysis-view">' +
        '<p class="analysis-intro">Select data to fit each scenario. Filters apply to the three pillars below.</p>' +
        filterUI +
        '<section class="pillar"><h2>1. Hyperscaler growth areas</h2><p>Infrastructure expansion and product launches: where large providers are placing bets (model count, modalities, and recency).</p><table><thead><tr><th>Creator</th><th>Models</th><th>Modalities</th><th>Capabilities</th><th>Latest release</th></tr></thead><tbody>' + hyperscalerRows + '</tbody></table><p class="caveat">Hyperscalers = OpenAI, Google, Microsoft, Meta, Amazon, Anthropic, Apple, Nvidia. Strategic intent inferred from footprint and modalities.</p></section>' +
        '<section class="pillar"><h2>2. Market segments of focus</h2><p>K–12, postsecondary, advising/navigation/tutoring, workforce scaling. Filter above selects capability segments mapped to each.</p><p class="caveat"><strong>Mapping:</strong> K–12 = LLM, Speech, Text-to-Image. Postsecondary = LLM, Text-to-Video, Image Edit, Text-to-Image. Advising/Workforce = LLM, Speech, Text-to-Video, Text-to-Image.</p><table><thead><tr><th>Capability segment</th><th>Models</th><th>Active creators</th></tr></thead><tbody>' + segmentRows + '</tbody></table></section>' +
        '<section class="pillar"><h2>3. Capability acceleration</h2><p>Agentic/coding infrastructure proxy: models with coding and reasoning benchmarks (LiveCodeBench, etc.). Filter above narrows to coding index or LiveCodeBench.</p><table><thead><tr><th>#</th><th>Model</th><th>Creator</th><th>Coding index</th><th>Math index</th><th>LiveCodeBench</th></tr></thead><tbody>' + capabilityRows + '</tbody></table><ul class="caveat-list"><li><strong>Portable memory and learner context:</strong> Not in this dataset.</li><li><strong>Agentic systems:</strong> Coding/reasoning benchmarks are proxy for infrastructure that could support agentic workflows.</li><li><strong>Lock-in vs openness / Open protocols:</strong> Not in this dataset.</li></ul></section></div>';
    }

    function renderTabContent(tabId) {
      if (tabId === 'strategic-analysis') return getAnalysisHtml();
      var list = (data[tabId] && data[tabId].data) ? data[tabId].data : [];
      if (tabId === 'llms-models') {
        var rows = list.slice(0, 50).map(function(m, i) {
          var ev = m.evaluations || {}; var pr = m.pricing || {};
          return '<tr><td>' + (i + 1) + '</td><td><strong>' + esc(m.name) + '</strong></td><td>' + esc(m.model_creator && m.model_creator.name) + '</td><td>' + num(ev.artificial_analysis_intelligence_index) + '</td><td>' + num(ev.artificial_analysis_coding_index) + '</td><td>' + num(ev.artificial_analysis_math_index) + '</td><td>$' + num(pr.price_1m_output_tokens) + '</td><td>' + num(m.median_output_tokens_per_second) + '</td></tr>';
        }).join('');
        return '<h2>LLM models (top 50)</h2><table><thead><tr><th>#</th><th>Model</th><th>Creator</th><th>Intelligence</th><th>Coding</th><th>Math</th><th>Output $/1M</th><th>Speed (tok/s)</th></tr></thead><tbody>' + rows + '</tbody></table>';
      }
      var rows = list.slice(0, 30).map(function(m) {
        return '<tr><td>' + (m.rank != null ? m.rank : '-') + '</td><td><strong>' + esc(m.name) + '</strong></td><td>' + esc(m.model_creator && m.model_creator.name) + '</td><td>' + num(m.elo) + '</td><td>' + esc(m.ci95) + '</td><td>' + num(m.appearances) + '</td><td>' + esc(m.release_date) + '</td></tr>';
      }).join('');
      return '<h2>' + list.length + ' models</h2><table><thead><tr><th>Rank</th><th>Model</th><th>Creator</th><th>ELO</th><th>CI 95%</th><th>Appearances</th><th>Release</th></tr></thead><tbody>' + rows + '</tbody></table>';
    }

    function render() {
      var llms = (data['llms-models'] && data['llms-models'].data) ? data['llms-models'].data : [];
      var contentEl = document.getElementById('content');
      var tabsEl = document.getElementById('tabs');
      if (!contentEl) return;
      if (Object.keys(data).length === 0 || (llms.length === 0 && !(data['text-to-image'] && data['text-to-image'].data && data['text-to-image'].data.length))) {
        contentEl.innerHTML = '<div class="no-data-msg">No data embedded. Run: <code>powershell -ExecutionPolicy Bypass -File scripts\\build-standalone.ps1</code></div>';
        if (document.getElementById('stats')) document.getElementById('stats').innerHTML = '';
        if (tabsEl) tabsEl.innerHTML = '';
        return;
      }
      document.getElementById('stats').innerHTML = '<div class="stat-card"><span class="stat-value">' + llms.length + '</span><span class="stat-label">LLM models</span></div><div class="stat-card"><span class="stat-value">' + ((data['text-to-image'] && data['text-to-image'].data) ? data['text-to-image'].data.length : 0) + '</span><span class="stat-label">Text-to-image</span></div><div class="stat-card"><span class="stat-value">' + ((data['text-to-video'] && data['text-to-video'].data) ? data['text-to-video'].data.length : 0) + '</span><span class="stat-label">Text-to-video</span></div>';
      if (tabsEl) {
        tabsEl.innerHTML = tabIds.map(function(id) {
          var list = (data[id] && data[id].data) ? data[id].data : [];
          var label = (labels[id] || id) + (id === 'strategic-analysis' ? '' : ' (' + list.length + ')');
          return '<button type="button" class="' + (id === activeTab ? 'active' : '') + '" data-tab="' + id + '">' + label + '</button>';
        }).join('');
        tabsEl.querySelectorAll('button').forEach(function(btn) {
          btn.addEventListener('click', function() { activeTab = btn.dataset.tab; render(); });
        });
      }
      contentEl.innerHTML = renderTabContent(activeTab);
    }

    function init() {
      var contentEl = document.getElementById('content');
      if (!contentEl) return;
      contentEl.innerHTML = '<p style="padding:1rem;color:#64748b;">Parsing data...</p>';
      try {
        var el = document.getElementById('aa-data');
        if (el && el.textContent) data = JSON.parse(atob(el.textContent.trim()));
      } catch (e) {
        contentEl.innerHTML = '<div class="no-data-msg">Failed to parse: ' + (e.message || e) + '</div>';
        return;
      }
      try {
        render();
      } catch (err) {
        contentEl.innerHTML = '<div class="no-data-msg">Error: ' + (err.message || err) + '</div>';
      }
    }
    var initTries = 0;
    function run() {
      var contentEl = document.getElementById('content');
      var dataEl = document.getElementById('aa-data');
      if (contentEl && dataEl && dataEl.textContent) init();
      else if (initTries++ < 40) setTimeout(run, 50);
      else if (contentEl) contentEl.innerHTML = '<div class="no-data-msg">Load failed. Open in Chrome or Edge, or try the viewer: npm run dev then open http://localhost:5173/artificial-analysis-viewer.html</div>';
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
    else run();
  </script>
</body>
</html>
"@

[System.IO.File]::WriteAllText($outPath, $html, [System.Text.UTF8Encoding]::new($true))
Write-Host "Wrote: $outPath"
