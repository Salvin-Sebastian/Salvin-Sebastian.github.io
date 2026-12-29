const fs = require('fs');
const path = require('path');

function formatBytes(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

const CODE_EXTS = new Set([
  '.py', '.js', '.jsx', '.mjs', '.cjs', '.ts', '.tsx',
  '.c', '.cpp', '.cc', '.h', '.hpp', '.cs', '.java',
  '.go', '.rs', '.rb', '.php', '.swift', '.kt', '.r', '.sql',
  '.html', '.htm', '.css', '.scss', '.sass', '.less',
  '.vue', '.svelte', '.ipynb', '.sh', '.bash', '.zsh', '.ps1', '.bat', '.cmd'
]);

const DOC_EXTS = new Set([
  '.pdf', '.md', '.markdown', '.txt', '.rtf',
  '.doc', '.docx', '.ppt', '.pptx', '.xls', '.xlsx',
  '.csv', '.tsv', '.odt', '.ods', '.odp'
]);

const IMAGE_EXTS = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg', '.bmp', '.ico', '.avif'
]);

const VIDEO_EXTS = new Set(['.mp4', '.webm', '.mov']);
const AUDIO_EXTS = new Set(['.mp3', '.wav', '.ogg', '.flac', '.m4a']);

const ARCHIVE_CONFIG_EXTS = new Set([
  '.zip', '.tar', '.gz', '.tgz', '.7z', '.rar', '.whl',
  '.json', '.yaml', '.yml', '.toml', '.ini', '.cfg', '.conf', '.env', '.lock', '.xml'
]);

const TEXT_PREVIEW_EXTS = new Set([
  ...CODE_EXTS,
  '.md', '.markdown', '.txt', '.rtf', '.csv', '.tsv',
  '.json', '.yaml', '.yml', '.toml', '.ini', '.cfg', '.conf', '.env', '.xml', '.gitignore'
]);

const TEXT_FILENAMES = new Set(['README', 'LICENSE', 'Makefile', 'Dockerfile', 'Procfile']);

function detectCategory(relPath, ext) {
  const base = path.basename(relPath).toLowerCase();
  if (base === 'requirements.txt' || ext === '.bat' || ext === '.sh' || ext === '.ps1') {
    return 'config';
  }
  if (CODE_EXTS.has(ext)) return 'code';
  if (DOC_EXTS.has(ext) || TEXT_FILENAMES.has(path.basename(relPath))) return 'docs';
  if (IMAGE_EXTS.has(ext) || VIDEO_EXTS.has(ext) || AUDIO_EXTS.has(ext)) return 'media';
  if (ARCHIVE_CONFIG_EXTS.has(ext)) return 'config';
  return 'other';
}

function getFileTypeLabel(ext, fileName) {
  const map = {
    '.py': 'Python Script',
    '.js': 'JavaScript File',
    '.jsx': 'React JSX Component',
    '.ts': 'TypeScript File',
    '.tsx': 'React TSX Component',
    '.html': 'HTML Document',
    '.css': 'CSS Stylesheet',
    '.c': 'C Source File',
    '.cpp': 'C++ Source File',
    '.java': 'Java Source File',
    '.ipynb': 'Jupyter Notebook',
    '.pdf': 'PDF Document',
    '.md': 'Markdown Document',
    '.txt': 'Text File',
    '.csv': 'CSV Dataset',
    '.json': 'JSON File',
    '.yaml': 'YAML Config',
    '.yml': 'YAML Config',
    '.zip': 'ZIP Archive',
    '.bat': 'Windows Batch Script',
    '.sh': 'Shell Script',
    '.ps1': 'PowerShell Script',
    '.png': 'PNG Image',
    '.jpg': 'JPEG Image',
    '.jpeg': 'JPEG Image',
    '.webp': 'WebP Image',
    '.svg': 'SVG Vector Graphic',
    '.gif': 'GIF Image',
    '.mp4': 'MP4 Video',
    '.mp3': 'MP3 Audio',
    '.docx': 'Word Document',
    '.xlsx': 'Excel Spreadsheet',
    '.pptx': 'PowerPoint Presentation'
  };
  return map[ext] || (ext ? `${ext.replace('.', '').toUpperCase()} File` : `File (${fileName})`);
}

function humanizeFilename(relPath) {
  const base = path.basename(relPath, path.extname(relPath));
  const match = base.match(/^(\d+[a-zA-Z]?)[_\-\s]+(.+)$/);
  let q = '';
  let namePart = base;
  if (match) {
    q = match[1].toUpperCase();
    namePart = match[2];
  }
  const title = namePart
    .replace(/[_\-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
  return { q, title: title || path.basename(relPath) };
}

function walkFiles(dir, baseDir = dir) {
  const results = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === '.DS_Store' || entry.name === 'Thumbs.db' || entry.name === '.git') {
      continue;
    }
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath, baseDir));
    } else if (entry.isFile()) {
      const relPath = path.relative(baseDir, fullPath).split(path.sep).join('/');
      results.push({ fullPath, relPath });
    }
  }
  return results;
}

function getQuestionSortValue(item) {
  if (item.q) {
    const num = parseFloat(item.q);
    if (!Number.isNaN(num)) {
      const suffix = item.q.replace(/^\d+/, '');
      return num + (suffix ? 0.5 : 0);
    }
  }
  const match = path.basename(item.name).match(/^(\d+)/);
  if (match) return parseFloat(match[1]);
  return 999999;
}

const HUB_GENERATED_MARKER = '<!-- hub-index-generator -->';
const HUB_MARKER_FILENAME = '.hub-generated';

function normalizeRelPath(p) {
  return String(p || '').replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
}

function getDefaultZipName(cleanPath) {
  const base = path.posix.basename(normalizeRelPath(cleanPath));
  return `${base || 'hub'}_files.zip`;
}

function resolveZipName(hubConfig, localMeta, cleanPath) {
  return (localMeta && localMeta.zipName) || (hubConfig && hubConfig.zipName) || getDefaultZipName(cleanPath);
}

function encodePathSegments(relPath) {
  return String(relPath)
    .split('/')
    .map(encodeURIComponent)
    .join('/');
}

function toSafeScriptJson(value) {
  return JSON.stringify(value)
    .replace(/<\/script/gi, '<\\/script')
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function resolveUniqueSubdir(destDir, preferredName = '_source') {
  let candidate = preferredName;
  let counter = 1;
  while (fs.existsSync(path.join(destDir, candidate))) {
    candidate = `${preferredName}-${counter++}`;
  }
  return candidate;
}

function isGeneratedHubHtml(htmlContent) {
  return (
    htmlContent.includes(HUB_GENERATED_MARKER) ||
    (htmlContent.includes('const HUB_BASE =') && htmlContent.includes('const fileData ='))
  );
}

function preserveUserIndexIfPresent(destDir) {
  const indexPath = path.join(destDir, 'index.html');
  if (!fs.existsSync(indexPath) || !fs.statSync(indexPath).isFile()) {
    return;
  }
  const existingHtml = fs.readFileSync(indexPath, 'utf8');
  if (isGeneratedHubHtml(existingHtml)) {
    return;
  }
  const separateDir = resolveUniqueSubdir(destDir, '_source');
  const separateDirPath = path.join(destDir, separateDir);
  fs.mkdirSync(separateDirPath, { recursive: true });
  fs.renameSync(indexPath, path.join(separateDirPath, 'index.html'));
}

function generateHubIndex(hubConfig, destDir, localMeta = {}) {
  const cleanPath = normalizeRelPath(hubConfig.path || 'roji') || 'roji';
  const zipName = resolveZipName(hubConfig, localMeta, cleanPath);
  const zipAliases = new Set(hubConfig.zipAliases || []);
  const fileMetadata = localMeta.files || hubConfig.files || {};

  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
  }

  // Keep any user-provided index.html in a separate download location before scanning/overwriting
  preserveUserIndexIfPresent(destDir);

  const allFiles = walkFiles(destDir).filter(({ relPath }) => {
    const base = path.basename(relPath);
    if (relPath === 'index.html' || relPath === 'hub.json' || relPath === '.hub-generated') return false;
    if (zipAliases.has(relPath) && relPath !== zipName) return false;
    if (base.startsWith('.')) return false;
    return true;
  });

  const items = [];
  for (const { fullPath, relPath } of allFiles) {
    const stat = fs.statSync(fullPath);
    const ext = path.extname(relPath).toLowerCase();
    const baseName = path.basename(relPath);
    const meta = fileMetadata[relPath] || fileMetadata[baseName] || {};

    const category = meta.category || detectCategory(relPath, ext);
    const isText = TEXT_PREVIEW_EXTS.has(ext) || TEXT_FILENAMES.has(baseName);

    let content = null;
    if (isText && stat.size <= 512 * 1024) {
      content = fs.readFileSync(fullPath, 'utf8');
    }

    const parsed = humanizeFilename(relPath);
    const isPrimaryZip = relPath === zipName;

    const itemQ = meta.q !== undefined ? meta.q : parsed.q;
    const itemTitle =
      meta.title ||
      (isPrimaryZip ? `All-in-One ${cleanPath} ZIP Bundle` : parsed.title);
    const itemDesc =
      meta.desc ||
      (isPrimaryZip
        ? `Complete downloadable archive containing all files in /${cleanPath}/ (${formatBytes(stat.size)}).`
        : `${getFileTypeLabel(ext, baseName)} • ${formatBytes(stat.size)}${relPath.includes('/') ? ` • in ${path.posix.dirname(relPath)}/` : ''}`);
    const itemExpected = meta.expected || '';

    items.push({
      name: relPath,
      ext,
      size: stat.size,
      sizeFormatted: formatBytes(stat.size),
      category,
      q: itemQ,
      title: itemTitle,
      desc: itemDesc,
      expected: itemExpected,
      hasCode: content !== null,
      code: content
    });
  }

  // Logical sort: Primary ZIP -> other ZIPs -> README -> PDFs -> numbered items -> code -> rest
  items.sort((a, b) => {
    if (a.name === zipName && b.name !== zipName) return -1;
    if (b.name === zipName && a.name !== zipName) return 1;

    if (a.ext === '.zip' && b.ext !== '.zip') return -1;
    if (b.ext === '.zip' && a.ext !== '.zip') return 1;

    if (a.name === 'README.md' && b.name !== 'README.md') return -1;
    if (b.name === 'README.md' && a.name !== 'README.md') return 1;

    const qA = getQuestionSortValue(a);
    const qB = getQuestionSortValue(b);
    if (qA !== qB) return qA - qB;

    if (a.category === 'code' && b.category !== 'code') return -1;
    if (b.category === 'code' && a.category !== 'code') return 1;

    return a.name.localeCompare(b.name);
  });

  const codeCount = items.filter((i) => i.category === 'code').length;
  const docsCount = items.filter((i) => i.category === 'docs').length;
  const mediaCount = items.filter((i) => i.category === 'media').length;
  const configCount = items.filter((i) => i.category === 'config').length;
  const otherCount = items.filter((i) => i.category === 'other').length;
  const totalNonZipCount = items.filter((i) => i.ext !== '.zip').length;

  const badgeText = localMeta.badge || hubConfig.badge || `Custom File Hub • /${cleanPath}`;
  const titleText = localMeta.title || hubConfig.title || cleanPath;
  const titleHighlight = localMeta.titleHighlight !== undefined
    ? localMeta.titleHighlight
    : (hubConfig.titleHighlight !== undefined ? hubConfig.titleHighlight : 'File Hub');
  const pageTitle = localMeta.pageTitle || hubConfig.pageTitle || `${titleText} ${titleHighlight} | Salvin Sebastian`;
  const descText =
    localMeta.description ||
    hubConfig.description ||
    `Browse, preview, copy, and download all saved files, code, documents, and media in /${cleanPath}/.`;
  const githubUrl = localMeta.githubUrl || hubConfig.githubUrl || `https://github.com/Salvin-Sebastian/Salvin-Sebastian.github.io/tree/main/${hubConfig.sourceDir || cleanPath}`;
  const footerText = localMeta.footerText || hubConfig.footerText || 'Custom File & Code Hub';
  const noindex = hubConfig.noindex !== false;

  const zipItem = items.find((i) => i.name === zipName);
  const zipSizeLabel = zipItem ? ` (${zipItem.sizeFormatted})` : '';

  const tabsHtml = [
    `<button class="tab-btn active" data-cat="all">All (${items.length})</button>`,
    codeCount > 0 ? `<button class="tab-btn" data-cat="code">Code & Scripts (${codeCount})</button>` : '',
    docsCount > 0 ? `<button class="tab-btn" data-cat="docs">Docs & PDFs (${docsCount})</button>` : '',
    mediaCount > 0 ? `<button class="tab-btn" data-cat="media">Images & Media (${mediaCount})</button>` : '',
    configCount > 0 ? `<button class="tab-btn" data-cat="config">Setup & ZIP (${configCount})</button>` : '',
    otherCount > 0 ? `<button class="tab-btn" data-cat="other">Other (${otherCount})</button>` : ''
  ].filter(Boolean).join('\n          ');

  const escapeXml = (str) =>
    String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const zipHref = zipItem
    ? escapeXml(`/${encodePathSegments(cleanPath)}/${encodePathSegments(zipName)}`)
    : '';

  // Safely embed JSON inside <script> (escape </script> and every '<' sequence)
  const safeJsonItems = toSafeScriptJson(items);

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  ${HUB_GENERATED_MARKER}
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  ${noindex ? '<meta name="robots" content="noindex, nofollow">' : ''}
  <title>${escapeXml(pageTitle)}</title>
  <meta name="description" content="${escapeXml(descText)}">
  <link rel="icon" type="image/x-icon" href="/icons/favicon.ico">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg: #090b10;
      --bg-card: rgba(18, 22, 34, 0.75);
      --bg-card-hover: rgba(28, 34, 52, 0.85);
      --bg-code: #0b0f19;
      --border: rgba(255, 255, 255, 0.08);
      --border-accent: rgba(56, 189, 248, 0.35);
      --text: #cbd5e1;
      --text-muted: #64748b;
      --text-heading: #f8fafc;
      --accent-cyan: #38bdf8;
      --accent-purple: #a855f7;
      --accent-blue: #3b82f6;
      --accent-emerald: #10b981;
      --accent-amber: #f59e0b;
      --accent-rose: #f43f5e;
      --gradient: linear-gradient(135deg, #38bdf8 0%, #a855f7 100%);
      --gradient-subtle: linear-gradient(135deg, rgba(56, 189, 248, 0.15) 0%, rgba(168, 85, 247, 0.15) 100%);
      --font-sans: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      --font-mono: 'Fira Code', ui-monospace, Consolas, monospace;
      --radius: 12px;
      --shadow: 0 10px 30px -10px rgba(0, 0, 0, 0.5);
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      background-color: var(--bg);
      color: var(--text);
      font-family: var(--font-sans);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      position: relative;
      overflow-x: hidden;
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
    }

    /* Ambient background glow */
    body::before {
      content: '';
      position: fixed;
      top: -220px;
      left: 50%;
      transform: translateX(-50%);
      width: 900px;
      height: 650px;
      background: radial-gradient(circle, rgba(56, 189, 248, 0.14) 0%, rgba(168, 85, 247, 0.09) 45%, transparent 70%);
      pointer-events: none;
      z-index: 0;
    }

    a {
      color: var(--accent-cyan);
      text-decoration: none;
      transition: all 0.2s ease;
    }
    a:hover {
      color: #7dd3fc;
    }

    .container {
      width: 100%;
      max-width: 1220px;
      margin: 0 auto;
      padding: 0 24px;
      position: relative;
      z-index: 1;
    }

    /* HEADER */
    header.site-header {
      background: rgba(9, 11, 16, 0.85);
      backdrop-filter: blur(16px);
      border-bottom: 1px solid var(--border);
      position: sticky;
      top: 0;
      z-index: 100;
      padding: 16px 0;
    }
    .nav-inner {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .breadcrumb-nav {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 14px;
      font-weight: 600;
    }
    .breadcrumb-nav .site-link {
      color: var(--text-heading);
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid var(--border);
    }
    .breadcrumb-nav .site-link:hover {
      background: rgba(255, 255, 255, 0.08);
      border-color: rgba(255, 255, 255, 0.2);
    }
    .breadcrumb-nav .sep {
      color: var(--text-muted);
    }
    .breadcrumb-nav .current-badge {
      color: var(--accent-cyan);
      background: rgba(56, 189, 248, 0.1);
      border: 1px solid var(--border-accent);
      padding: 6px 12px;
      border-radius: 8px;
      font-family: var(--font-mono);
      font-size: 13px;
    }
    .nav-actions {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      font-size: 13px;
      font-weight: 600;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.2s ease;
      border: 1px solid transparent;
      font-family: var(--font-sans);
    }
    .btn-primary {
      background: var(--gradient);
      color: #0b0f19;
      font-weight: 700;
      box-shadow: 0 4px 14px rgba(56, 189, 248, 0.35);
    }
    .btn-primary:hover {
      opacity: 0.95;
      transform: translateY(-1px);
      box-shadow: 0 6px 20px rgba(56, 189, 248, 0.5);
      color: #000;
    }
    .btn-ghost {
      background: rgba(255, 255, 255, 0.04);
      color: var(--text);
      border-color: var(--border);
    }
    .btn-ghost:hover {
      background: rgba(255, 255, 255, 0.08);
      color: var(--text-heading);
      border-color: rgba(255, 255, 255, 0.2);
    }

    /* HERO */
    .hero-section {
      padding: 48px 0 32px;
      text-align: center;
    }
    .hero-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 14px;
      background: rgba(56, 189, 248, 0.1);
      border: 1px solid rgba(56, 189, 248, 0.3);
      color: var(--accent-cyan);
      border-radius: 30px;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.5px;
      text-transform: uppercase;
      margin-bottom: 20px;
    }
    .hero-title {
      font-size: 42px;
      font-weight: 800;
      color: var(--text-heading);
      letter-spacing: -0.5px;
      margin-bottom: 12px;
      line-height: 1.2;
    }
    .hero-title span {
      background: var(--gradient);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .hero-desc {
      font-size: 16px;
      color: var(--text-muted);
      max-width: 760px;
      margin: 0 auto 32px;
    }
    .stats-row {
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      gap: 16px;
      margin-bottom: 32px;
    }
    .stat-pill {
      background: var(--bg-card);
      border: 1px solid var(--border);
      padding: 10px 18px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .stat-pill strong {
      color: var(--accent-cyan);
      font-size: 18px;
      font-family: var(--font-mono);
    }
    .stat-pill span {
      font-size: 13px;
      color: var(--text-muted);
    }

    .hero-ctas {
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      gap: 12px;
    }

    /* CONTROLS (SEARCH & TABS) */
    .controls-wrapper {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 18px 20px;
      margin-bottom: 24px;
      backdrop-filter: blur(12px);
    }
    .controls-top {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
    }
    .search-box {
      flex: 1;
      min-width: 280px;
      position: relative;
    }
    .search-box svg {
      position: absolute;
      left: 14px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--text-muted);
      pointer-events: none;
    }
    .search-input {
      width: 100%;
      padding: 12px 40px 12px 42px;
      background: rgba(0, 0, 0, 0.4);
      border: 1px solid var(--border);
      border-radius: 8px;
      color: var(--text-heading);
      font-size: 14px;
      font-family: var(--font-sans);
      outline: none;
      transition: all 0.2s ease;
    }
    .search-input:focus {
      border-color: var(--accent-cyan);
      box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.2);
    }
    .search-clear {
      position: absolute;
      right: 12px;
      top: 50%;
      transform: translateY(-50%);
      background: transparent;
      border: none;
      color: var(--text-muted);
      cursor: pointer;
      font-size: 14px;
      display: none;
    }
    .search-clear:hover {
      color: var(--text-heading);
    }
    .filter-tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .tab-btn {
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid var(--border);
      color: var(--text-muted);
      padding: 7px 14px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .tab-btn:hover {
      background: rgba(255, 255, 255, 0.08);
      color: var(--text-heading);
    }
    .tab-btn.active {
      background: rgba(56, 189, 248, 0.15);
      border-color: var(--accent-cyan);
      color: #38bdf8;
    }
    .controls-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 13px;
      color: var(--text-muted);
      border-top: 1px solid var(--border);
      padding-top: 12px;
    }

    /* DIRECTORY TABLE */
    .table-container {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      overflow: hidden;
      box-shadow: var(--shadow);
      margin-bottom: 60px;
    }
    table.file-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }
    thead th {
      background: rgba(0, 0, 0, 0.4);
      padding: 14px 18px;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: var(--text-muted);
      border-bottom: 1px solid var(--border);
    }
    tbody tr {
      border-bottom: 1px solid var(--border);
      transition: background 0.15s ease;
    }
    tbody tr:last-child {
      border-bottom: none;
    }
    tbody tr:hover {
      background: var(--bg-card-hover);
    }
    td {
      padding: 14px 18px;
      font-size: 14px;
      vertical-align: middle;
    }
    .col-name {
      display: flex;
      align-items: center;
      gap: 12px;
      font-weight: 600;
      flex-wrap: wrap;
    }
    .file-icon {
      font-size: 20px;
      width: 28px;
      height: 28px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border-radius: 6px;
      flex-shrink: 0;
    }
    .file-link {
      color: var(--text-heading);
      font-family: var(--font-mono);
      font-size: 13px;
      cursor: pointer;
      word-break: break-all;
    }
    .file-link:hover {
      color: var(--accent-cyan);
    }
    .badge-tag {
      font-size: 10px;
      text-transform: uppercase;
      padding: 2px 6px;
      border-radius: 4px;
      font-weight: 700;
      letter-spacing: 0.5px;
    }
    .badge-q { background: rgba(56, 189, 248, 0.2); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.35); font-family: var(--font-mono); }
    .badge-py { background: rgba(56, 189, 248, 0.15); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.3); }
    .badge-pdf { background: rgba(239, 68, 68, 0.15); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.3); }
    .badge-media { background: rgba(16, 185, 129, 0.15); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.3); }
    .badge-zip { background: rgba(168, 85, 247, 0.15); color: #c084fc; border: 1px solid rgba(168, 85, 247, 0.3); }
    .badge-bat { background: rgba(245, 158, 11, 0.15); color: #f59e0b; border: 1px solid rgba(245, 158, 11, 0.3); }
    .badge-doc { background: rgba(148, 163, 184, 0.15); color: #cbd5e1; border: 1px solid rgba(148, 163, 184, 0.3); }

    .col-desc {
      color: var(--text);
      max-width: 480px;
      font-size: 13.5px;
    }
    .col-title {
      font-weight: 600;
      color: var(--text-heading);
      margin-bottom: 2px;
    }
    .col-sub {
      color: var(--text-muted);
      font-size: 12.5px;
    }
    .col-size {
      color: var(--text-muted);
      font-family: var(--font-mono);
      font-size: 12.5px;
      white-space: nowrap;
    }
    .col-actions {
      text-align: right;
      white-space: nowrap;
    }
    .action-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 6px 10px;
      font-size: 12px;
      font-weight: 600;
      border-radius: 6px;
      border: 1px solid var(--border);
      background: rgba(255, 255, 255, 0.04);
      color: var(--text);
      cursor: pointer;
      transition: all 0.2s ease;
      margin-left: 6px;
    }
    .action-btn:hover {
      background: rgba(255, 255, 255, 0.1);
      color: var(--text-heading);
      border-color: rgba(255, 255, 255, 0.25);
    }
    .action-btn.copy:hover {
      border-color: var(--accent-cyan);
      color: #38bdf8;
    }
    .action-btn.download:hover {
      border-color: var(--accent-purple);
      color: #c084fc;
    }

    /* MODAL CODE / MEDIA VIEWER */
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.8);
      backdrop-filter: blur(8px);
      z-index: 1000;
      display: none;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .modal-backdrop.open {
      display: flex;
    }
    .modal-dialog {
      background: #0d111a;
      border: 1px solid rgba(255, 255, 255, 0.15);
      border-radius: var(--radius);
      width: 100%;
      max-width: 900px;
      max-height: 88vh;
      display: flex;
      flex-direction: column;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.7);
      overflow: hidden;
      animation: modalIn 0.2s ease-out forwards;
    }
    @keyframes modalIn {
      from { transform: scale(0.96); opacity: 0; }
      to { transform: scale(1); opacity: 1; }
    }
    .modal-header {
      padding: 16px 20px;
      background: #131826;
      border-bottom: 1px solid var(--border);
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
    }
    .modal-title-wrap {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
    }
    .modal-filename {
      font-family: var(--font-mono);
      font-size: 15px;
      font-weight: 700;
      color: var(--text-heading);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .modal-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    .modal-body {
      padding: 20px;
      overflow-y: auto;
      flex: 1;
    }
    pre.code-block {
      background: #090c13;
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 16px;
      color: #e2e8f0;
      font-family: var(--font-mono);
      font-size: 13px;
      line-height: 1.6;
      overflow-x: auto;
      white-space: pre;
    }

    /* TOAST */
    .toast {
      position: fixed;
      bottom: 24px;
      right: 24px;
      background: #1e293b;
      color: #f8fafc;
      padding: 12px 20px;
      border-radius: 8px;
      border: 1px solid var(--accent-cyan);
      box-shadow: 0 10px 25px rgba(0,0,0,0.5);
      font-size: 13px;
      font-weight: 600;
      z-index: 2000;
      opacity: 0;
      transform: translateY(10px);
      transition: all 0.25s ease;
      pointer-events: none;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .toast.show {
      opacity: 1;
      transform: translateY(0);
    }

    /* FOOTER */
    footer.site-footer {
      margin-top: auto;
      border-top: 1px solid var(--border);
      padding: 32px 0;
      background: rgba(9, 11, 16, 0.95);
      text-align: center;
      color: var(--text-muted);
      font-size: 13px;
    }

    @media (max-width: 768px) {
      .hero-title { font-size: 28px; }
      .col-desc { display: none; }
      thead th:nth-child(2) { display: none; }
      .nav-actions .btn-ghost { display: none; }
    }
  </style>
</head>
<body>

  <!-- HEADER -->
  <header class="site-header">
    <div class="container nav-inner">
      <div class="breadcrumb-nav">
        <a href="/" class="site-link">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
          Salvin Sebastian
        </a>
        <span class="sep">/</span>
        <span class="current-badge">📁 ${escapeXml(cleanPath)}</span>
      </div>
      <div class="nav-actions">
        ${zipItem ? `<a href="${zipHref}" download class="btn btn-primary">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
          Download ZIP
        </a>` : ''}
      </div>
    </div>
  </header>

  <!-- MAIN -->
  <main class="container">
    <section class="hero-section">
      <div class="hero-badge">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
        ${escapeXml(badgeText)}
      </div>
      <h1 class="hero-title">${escapeXml(titleText)}${titleHighlight ? ` <span>${escapeXml(titleHighlight)}</span>` : ''}</h1>
      <p class="hero-desc">
        ${escapeXml(descText)}
      </p>

      <div class="stats-row">
        <div class="stat-pill">
          <strong>${totalNonZipCount}</strong>
          <span>Saved Files</span>
        </div>
        <div class="stat-pill">
          <strong>${codeCount}</strong>
          <span>Code & Scripts</span>
        </div>
        <div class="stat-pill">
          <strong>All Formats</strong>
          <span>Preview & Copy</span>
        </div>
        <div class="stat-pill">
          <strong>100%</strong>
          <span>ZIP Downloadable</span>
        </div>
      </div>

      <div class="hero-ctas">
        ${zipItem ? `<a href="${zipHref}" download class="btn btn-primary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
          Download All Files (ZIP${zipSizeLabel})
        </a>` : ''}
        <a href="${escapeXml(githubUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
          View on GitHub
        </a>
      </div>
    </section>

    <!-- SEARCH & CONTROLS -->
    <div class="controls-wrapper">
      <div class="controls-top">
        <div class="search-box">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <input type="text" id="searchInput" class="search-input" placeholder="Search by file name, number, topic, or type... [/]" autocomplete="off">
          <button id="searchClear" class="search-clear">✕</button>
        </div>
        <div class="filter-tabs">
          ${tabsHtml}
        </div>
      </div>
      <div class="controls-meta">
        <span id="resultCount">Showing ${items.length} files</span>
        <span>Click any row to preview, copy, or download</span>
      </div>
    </div>

    <!-- TABLE -->
    <div class="table-container">
      <table class="file-table">
        <thead>
          <tr>
            <th style="width: 32%;">File Name</th>
            <th style="width: 44%;">Topic / Description</th>
            <th style="width: 10%;">Size</th>
            <th style="width: 14%; text-align: right;">Actions</th>
          </tr>
        </thead>
        <tbody id="filesBody">
          <!-- Populated by JavaScript -->
        </tbody>
      </table>
    </div>
  </main>

  <!-- MODAL / VIEWER -->
  <div id="modalBackdrop" class="modal-backdrop">
    <div class="modal-dialog">
      <div class="modal-header">
        <div class="modal-title-wrap">
          <span id="modalIcon" class="file-icon">📄</span>
          <span id="modalFilename" class="modal-filename">filename</span>
          <span id="modalBadge" class="badge-tag badge-py">FILE</span>
        </div>
        <div class="modal-actions">
          <button id="modalCopyBtn" class="action-btn copy">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
            Copy Code
          </button>
          <a id="modalDownloadBtn" href="#" download class="action-btn download">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            Download
          </a>
          <button id="modalCloseBtn" class="action-btn">✕</button>
        </div>
      </div>
      <div class="modal-body" id="modalBody">
        <!-- Rendered Code or Media -->
      </div>
    </div>
  </div>

  <!-- TOAST -->
  <div id="toast" class="toast">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
    <span id="toastMsg">Copied to clipboard</span>
  </div>

  <!-- FOOTER -->
  <footer class="site-footer">
    <div class="container">
      <p>
        ${escapeXml(footerText)} • Maintained by <a href="/">Salvin Sebastian</a> • Hosted on GitHub Pages
      </p>
    </div>
  </footer>

  <!-- SCRIPT DATA & LOGIC -->
  <script>
    const HUB_BASE = ${toSafeScriptJson(`/${cleanPath}/`)};
    const fileData = ${safeJsonItems};

    const IMAGE_EXTS = ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg', '.bmp', '.ico', '.avif'];
    const VIDEO_EXTS = ['.mp4', '.webm', '.mov'];
    const AUDIO_EXTS = ['.mp3', '.wav', '.ogg', '.flac', '.m4a'];

    function getIcon(file) {
      if (file.ext === '.pdf') return '📕';
      if (file.ext === '.zip' || file.ext === '.tar' || file.ext === '.gz' || file.ext === '.7z' || file.ext === '.rar') return '📦';
      if (file.ext === '.py') return '🐍';
      if (file.ext === '.js' || file.ext === '.jsx' || file.ext === '.ts' || file.ext === '.tsx') return '⚡';
      if (file.ext === '.html' || file.ext === '.css' || file.ext === '.scss') return '🌐';
      if (file.ext === '.ipynb') return '📓';
      if (file.ext === '.md') return '📝';
      if (file.ext === '.bat' || file.ext === '.sh' || file.ext === '.ps1') return '⚙️';
      if (file.ext === '.json' || file.ext === '.yaml' || file.ext === '.yml') return '🧩';
      if (IMAGE_EXTS.includes(file.ext)) return '🖼️';
      if (VIDEO_EXTS.includes(file.ext)) return '🎬';
      if (AUDIO_EXTS.includes(file.ext)) return '🎵';
      return '📄';
    }

    function getBadgeClass(ext, category) {
      if (ext === '.pdf') return 'badge-pdf';
      if (ext === '.zip' || ext === '.tar' || ext === '.gz' || ext === '.7z' || ext === '.rar') return 'badge-zip';
      if (ext === '.bat' || ext === '.sh' || ext === '.ps1') return 'badge-bat';
      if (category === 'media' || IMAGE_EXTS.includes(ext) || VIDEO_EXTS.includes(ext) || AUDIO_EXTS.includes(ext)) return 'badge-media';
      if (category === 'code') return 'badge-py';
      return 'badge-doc';
    }

    let currentFilter = 'all';
    let searchQuery = '';

    const filesBody = document.getElementById('filesBody');
    const searchInput = document.getElementById('searchInput');
    const searchClear = document.getElementById('searchClear');
    const resultCount = document.getElementById('resultCount');
    const modalBackdrop = document.getElementById('modalBackdrop');
    const modalFilename = document.getElementById('modalFilename');
    const modalBadge = document.getElementById('modalBadge');
    const modalIcon = document.getElementById('modalIcon');
    const modalBody = document.getElementById('modalBody');
    const modalCopyBtn = document.getElementById('modalCopyBtn');
    const modalDownloadBtn = document.getElementById('modalDownloadBtn');
    const modalCloseBtn = document.getElementById('modalCloseBtn');
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toastMsg');

    let currentModalFile = null;

    function buildFileUrl(fileName) {
      return HUB_BASE + fileName.split('/').map(encodeURIComponent).join('/');
    }

    function showToast(text) {
      toastMsg.innerText = text;
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 2500);
    }

    function copyToClipboard(text, label) {
      navigator.clipboard.writeText(text).then(() => {
        showToast('Copied ' + (label || 'content') + ' to clipboard!');
      }).catch(() => {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        showToast('Copied ' + (label || 'content') + ' to clipboard!');
      });
    }

    function renderTable() {
      const q = searchQuery.toLowerCase().trim();
      const filtered = fileData.filter(item => {
        const matchesCategory = currentFilter === 'all' || item.category === currentFilter;
        const matchesQuery = !q ||
          item.name.toLowerCase().includes(q) ||
          item.title.toLowerCase().includes(q) ||
          item.desc.toLowerCase().includes(q) ||
          item.ext.toLowerCase().includes(q) ||
          (item.q && ('q' + item.q).toLowerCase().includes(q)) ||
          (item.q && item.q.toLowerCase().includes(q));
        return matchesCategory && matchesQuery;
      });

      resultCount.innerText = 'Showing ' + filtered.length + ' of ' + fileData.length + ' files';

      if (fileData.length === 0) {
        filesBody.innerHTML = '<tr><td colspan="4" style="text-align:center; padding: 40px; color: var(--text-muted);">No files saved here yet. Add files to this folder and run sync to display them.</td></tr>';
        return;
      }

      if (filtered.length === 0) {
        filesBody.innerHTML = '<tr><td colspan="4" style="text-align:center; padding: 40px; color: var(--text-muted);">No matching files found. Try a different search term.</td></tr>';
        return;
      }

      filesBody.innerHTML = filtered.map(item => {
        const icon = getIcon(item);
        const badge = getBadgeClass(item.ext, item.category);
        const extName = item.ext ? item.ext.replace('.', '').toUpperCase() : 'FILE';
        const fileUrl = buildFileUrl(item.name);
        const safeName = escapeHtml(item.name);

        return \`
          <tr data-file="\${safeName}">
            <td>
              <div class="col-name">
                <span class="file-icon">\${icon}</span>
                <span class="file-link" data-action="view">\${safeName}</span>
                \${item.q ? \`<span class="badge-tag badge-q">Q\${escapeHtml(item.q)}</span>\` : ''}
                <span class="badge-tag \${badge}">\${escapeHtml(extName)}</span>
              </div>
            </td>
            <td>
              <div class="col-desc">
                <div class="col-title">\${escapeHtml(item.title)}</div>
                <div class="col-sub">\${escapeHtml(item.desc)}</div>
              </div>
            </td>
            <td>
              <div class="col-size">\${escapeHtml(item.sizeFormatted)}</div>
            </td>
            <td class="col-actions">
              <button class="action-btn" data-action="view" title="Preview file">
                👁️ View
              </button>
              \${item.hasCode ? \`
                <button class="action-btn copy" data-action="copy" title="Copy code">
                  📋 Copy
                </button>
              \` : ''}
              <a href="\${fileUrl}" download class="action-btn download" title="Download raw file">
                ⬇️ Download
              </a>
            </td>
          </tr>
        \`;
      }).join('');
    }

    function openFileViewer(fileName) {
      const file = fileData.find(f => f.name === fileName);
      if (!file) return;

      const fileUrl = buildFileUrl(file.name);
      const extLabel = file.ext ? file.ext.replace('.', '').toUpperCase() : 'FILE';

      currentModalFile = file;
      modalFilename.innerText = file.name;
      modalIcon.innerText = getIcon(file);
      modalBadge.className = 'badge-tag ' + getBadgeClass(file.ext, file.category);
      modalBadge.innerText = file.q ? ('Q' + file.q + ' • ' + extLabel) : extLabel;
      modalDownloadBtn.href = fileUrl;

      if (file.hasCode && file.code !== null) {
        modalCopyBtn.style.display = 'inline-flex';
        modalBody.innerHTML =
          '<div style="margin-bottom: 14px;">' +
            '<h3 style="color:#f8fafc; font-size:16px; margin-bottom:4px;">' + escapeHtml(file.title) + '</h3>' +
            '<p style="color:#94a3b8; font-size:13px;">' + escapeHtml(file.desc) + '</p>' +
            (file.expected ? '<p style="color:#38bdf8; font-size:12px; margin-top:4px;"><strong>Expected Output:</strong> ' + escapeHtml(file.expected) + '</p>' : '') +
          '</div>' +
          '<pre class="code-block"><code>' + escapeHtml(file.code) + '</code></pre>';
      } else if (file.ext === '.pdf') {
        modalCopyBtn.style.display = 'none';
        modalBody.innerHTML = '<div style="text-align:center;">' +
          '<div style="margin-bottom: 14px;">' +
            '<h3 style="color:#f8fafc; margin-bottom:6px;">' + escapeHtml(file.title) + '</h3>' +
            '<p style="color:#94a3b8; font-size:13px; margin-bottom: 14px;">' + escapeHtml(file.desc) + '</p>' +
            '<div style="display:flex; justify-content:center; gap:12px; flex-wrap:wrap; margin-bottom:16px;">' +
              '<a href="' + fileUrl + '" target="_blank" class="btn btn-primary">Open Full PDF in New Tab</a>' +
              '<a href="' + fileUrl + '" download class="btn btn-ghost">Download PDF (' + escapeHtml(file.sizeFormatted) + ')</a>' +
            '</div>' +
          '</div>' +
          '<iframe src="' + fileUrl + '" title="' + escapeHtml(file.name) + '" style="width:100%; height:56vh; border-radius:8px; border:1px solid rgba(255,255,255,0.12); background:#090c13;"></iframe>' +
          '</div>';
      } else if (IMAGE_EXTS.includes(file.ext)) {
        modalCopyBtn.style.display = 'none';
        modalBody.innerHTML = '<div style="text-align:center; padding: 12px;">' +
          '<h3 style="color:#f8fafc; margin-bottom:8px;">' + escapeHtml(file.title) + ' (' + escapeHtml(file.name) + ')</h3>' +
          '<p style="color:#94a3b8; font-size:13px; margin-bottom:18px;">' + escapeHtml(file.desc) + '</p>' +
          '<img src="' + fileUrl + '" alt="' + escapeHtml(file.name) + '" style="max-width:100%; max-height:480px; border-radius:8px; border:1px solid rgba(255,255,255,0.15); box-shadow:0 8px 30px rgba(0,0,0,0.6);">' +
          '<div style="margin-top:16px;"><a href="' + fileUrl + '" download class="btn btn-ghost">Download Image (' + escapeHtml(file.sizeFormatted) + ')</a></div>' +
          '</div>';
      } else if (VIDEO_EXTS.includes(file.ext)) {
        modalCopyBtn.style.display = 'none';
        modalBody.innerHTML = '<div style="text-align:center; padding: 12px;">' +
          '<h3 style="color:#f8fafc; margin-bottom:8px;">' + escapeHtml(file.title) + '</h3>' +
          '<p style="color:#94a3b8; font-size:13px; margin-bottom:18px;">' + escapeHtml(file.desc) + '</p>' +
          '<video src="' + fileUrl + '" controls style="max-width:100%; max-height:480px; border-radius:8px; border:1px solid rgba(255,255,255,0.15);"></video>' +
          '</div>';
      } else if (AUDIO_EXTS.includes(file.ext)) {
        modalCopyBtn.style.display = 'none';
        modalBody.innerHTML = '<div style="text-align:center; padding: 30px;">' +
          '<h3 style="color:#f8fafc; margin-bottom:8px;">' + escapeHtml(file.title) + '</h3>' +
          '<p style="color:#94a3b8; font-size:13px; margin-bottom:20px;">' + escapeHtml(file.desc) + '</p>' +
          '<audio src="' + fileUrl + '" controls style="width:100%; max-width:480px;"></audio>' +
          '</div>';
      } else if (file.ext === '.zip') {
        modalCopyBtn.style.display = 'none';
        modalBody.innerHTML = '<div style="text-align:center; padding: 40px;">' +
          '<h3 style="color:#f8fafc; margin-bottom:12px;">' + escapeHtml(file.title) + ' (' + escapeHtml(file.sizeFormatted) + ')</h3>' +
          '<p style="color:#94a3b8; margin-bottom: 24px;">' + escapeHtml(file.desc) + '</p>' +
          '<a href="' + fileUrl + '" download class="btn btn-primary">Download Complete ZIP Archive</a>' +
          '</div>';
      } else {
        modalCopyBtn.style.display = 'none';
        modalBody.innerHTML = '<div style="text-align:center; padding: 40px;">' +
          '<h3 style="color:#f8fafc; margin-bottom:10px;">' + escapeHtml(file.title) + '</h3>' +
          '<p style="color:#94a3b8; margin-bottom:20px;">' + escapeHtml(file.desc) + '</p>' +
          '<a href="' + fileUrl + '" download class="btn btn-primary">Download File (' + escapeHtml(file.sizeFormatted) + ')</a>' +
          '</div>';
      }

      modalBackdrop.classList.add('open');
      document.body.style.overflow = 'hidden';
    }

    function closeModal() {
      modalBody.querySelectorAll('audio, video').forEach((media) => {
        media.pause();
      });
      modalBackdrop.classList.remove('open');
      document.body.style.overflow = 'auto';
      currentModalFile = null;
    }

    function copyFileCode(fileName) {
      const file = fileData.find(f => f.name === fileName);
      if (file && file.code !== null) {
        copyToClipboard(file.code, file.name);
      }
    }

    function escapeHtml(text) {
      return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
    }

    // Event delegation on table rows
    filesBody.addEventListener('click', (e) => {
      const actionEl = e.target.closest('[data-action]');
      if (!actionEl) return;
      const row = actionEl.closest('tr[data-file]');
      if (!row) return;
      const fileName = row.getAttribute('data-file');
      const action = actionEl.getAttribute('data-action');
      if (action === 'view') openFileViewer(fileName);
      else if (action === 'copy') copyFileCode(fileName);
    });

    // Event Listeners
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      searchClear.style.display = searchQuery ? 'block' : 'none';
      renderTable();
    });

    searchClear.addEventListener('click', () => {
      searchInput.value = '';
      searchQuery = '';
      searchClear.style.display = 'none';
      renderTable();
      searchInput.focus();
    });

    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.cat;
        renderTable();
      });
    });

    modalCloseBtn.addEventListener('click', closeModal);
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeModal();
    });

    modalCopyBtn.addEventListener('click', () => {
      if (currentModalFile && currentModalFile.code !== null) {
        copyToClipboard(currentModalFile.code, currentModalFile.name);
      }
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
      if (e.key === '/' && document.activeElement !== searchInput) {
        e.preventDefault();
        searchInput.focus();
      }
    });

    // Initial render
    renderTable();
  </script>
</body>
</html>
`;

  fs.writeFileSync(path.join(destDir, 'index.html'), html, 'utf8');
  fs.writeFileSync(path.join(destDir, HUB_MARKER_FILENAME), `${cleanPath}\n`, 'utf8');
  console.log(`Successfully generated public/${cleanPath}/index.html (${items.length} items)`);
}

function runStandalone() {
  const rootDir = path.resolve(__dirname, '..');
  const configPath = path.join(rootDir, 'custom-hubs.config.json');
  if (fs.existsSync(configPath)) {
    const cfg = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    for (const hub of (cfg.hubs || [])) {
      if (hub.enabled === false || !hub.path) continue;
      const cleanPath = normalizeRelPath(hub.path);
      const srcDir = path.join(rootDir, normalizeRelPath(hub.sourceDir || cleanPath));
      const destDir = path.join(rootDir, 'public', cleanPath);
      const localMetaPath = path.join(srcDir, 'hub.json');
      const localMeta = fs.existsSync(localMetaPath)
        ? JSON.parse(fs.readFileSync(localMetaPath, 'utf8'))
        : {};
      generateHubIndex(hub, destDir, localMeta);
    }
  }
}

module.exports = {
  HUB_GENERATED_MARKER,
  HUB_MARKER_FILENAME,
  generateHubIndex,
  getDefaultZipName,
  isGeneratedHubHtml,
  normalizeRelPath,
  resolveUniqueSubdir,
  resolveZipName,
  runStandalone
};

// Allow running directly for standalone regeneration of configured hubs
if (require.main === module) {
  runStandalone();
}
