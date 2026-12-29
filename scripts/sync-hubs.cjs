const fs = require('fs');
const os = require('os');
const path = require('path');
const { execSync } = require('child_process');
const { generateHubIndex } = require('./generate-hub-index.cjs');

const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');
const configPath = path.join(rootDir, 'custom-hubs.config.json');
const manifestPath = path.join(__dirname, '.hubs-manifest.json');

if (!fs.existsSync(configPath)) {
  console.error('custom-hubs.config.json not found at:', configPath);
  process.exit(1);
}

const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
const hubs = (config.hubs || []).filter((h) => h.enabled !== false && h.path);

// Read previous generated hub paths so renamed/disabled hubs are cleaned up safely
let previousPaths = [];
if (fs.existsSync(manifestPath)) {
  try {
    previousPaths = JSON.parse(fs.readFileSync(manifestPath, 'utf8')).paths || [];
  } catch {
    previousPaths = [];
  }
}

const PROTECTED_PUBLIC_DIRS = new Set(['assets', 'icons', 'images']);
const activePaths = hubs.map((h) => h.path.replace(/^\/+|\/+$/g, ''));

for (const oldPath of previousPaths) {
  if (!activePaths.includes(oldPath) && !PROTECTED_PUBLIC_DIRS.has(oldPath)) {
    const oldDest = path.join(publicDir, oldPath);
    if (fs.existsSync(oldDest) && fs.existsSync(path.join(oldDest, 'index.html'))) {
      console.log(`Removing stale hub output directory public/${oldPath}/...`);
      fs.rmSync(oldDest, { recursive: true, force: true });
    }
  }
}

function copyDirectoryRecursive(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }
  const entries = fs.readdirSync(src, { withFileTypes: true });
  let count = 0;

  for (const entry of entries) {
    if (
      entry.name === 'hub.json' ||
      entry.name === '.DS_Store' ||
      entry.name === 'Thumbs.db' ||
      entry.name === '.git'
    ) {
      continue;
    }

    const srcEntry = path.join(src, entry.name);
    const destEntry = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      count += copyDirectoryRecursive(srcEntry, destEntry);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcEntry, destEntry);
      count++;
    }
  }
  return count;
}

for (const hub of hubs) {
  const cleanPath = hub.path.replace(/^\/+|\/+$/g, '');
  const sourceRel = (hub.sourceDir || cleanPath).replace(/^\/+|\/+$/g, '');
  const srcDir = path.join(rootDir, sourceRel);
  const destDir = path.join(publicDir, cleanPath);

  if (!fs.existsSync(srcDir)) {
    console.warn(`Source directory "${sourceRel}" not found for hub "/${cleanPath}/", creating empty directory...`);
    fs.mkdirSync(srcDir, { recursive: true });
  }

  // Load optional per-folder hub.json overrides
  const localMetaPath = path.join(srcDir, 'hub.json');
  let localMeta = {};
  if (fs.existsSync(localMetaPath)) {
    try {
      localMeta = JSON.parse(fs.readFileSync(localMetaPath, 'utf8'));
    } catch (err) {
      console.warn(`Warning: Could not parse ${localMetaPath}:`, err.message);
    }
  }

  // Clean destination directory so deleted files don't linger
  if (fs.existsSync(destDir)) {
    fs.rmSync(destDir, { recursive: true, force: true });
  }
  fs.mkdirSync(destDir, { recursive: true });

  console.log(`Syncing files from ${sourceRel}/ to public/${cleanPath}/...`);
  const copiedCount = copyDirectoryRecursive(srcDir, destDir);
  console.log(`Copied ${copiedCount} files to public/${cleanPath}/`);

  // Create downloadable ZIP archive from the clean synced files (before index.html & marker)
  const zipName = localMeta.zipName || hub.zipName || `${cleanPath}_files.zip`;
  const zipAliases = hub.zipAliases || [];

  if (copiedCount > 0) {
    const tmpZipPath = path.join(os.tmpdir(), `hub-${cleanPath}-${Date.now()}.zip`);
    const finalZipPath = path.join(destDir, zipName);
    try {
      console.log(`Creating ZIP archive public/${cleanPath}/${zipName}...`);
      if (process.platform === 'win32') {
        execSync(
          `powershell -NoProfile -Command "Compress-Archive -Path '${destDir}\\*' -DestinationPath '${tmpZipPath}' -Force"`,
          { stdio: 'inherit' }
        );
      } else {
        execSync(`cd "${destDir}" && zip -r "${tmpZipPath}" ./*`, { stdio: 'inherit' });
      }
      fs.copyFileSync(tmpZipPath, finalZipPath);
      fs.unlinkSync(tmpZipPath);

      for (const alias of zipAliases) {
        if (alias && alias !== zipName) {
          fs.copyFileSync(finalZipPath, path.join(destDir, alias));
        }
      }
      console.log(`ZIP archive created successfully at public/${cleanPath}/${zipName}`);
    } catch (err) {
      console.warn(`Could not create ZIP archive for ${cleanPath}:`, err.message);
      if (fs.existsSync(tmpZipPath)) fs.unlinkSync(tmpZipPath);
    }
  }

  // Generate interactive index.html viewer
  generateHubIndex(hub, destDir, localMeta);
}

fs.writeFileSync(manifestPath, JSON.stringify({ paths: activePaths }, null, 2), 'utf8');
