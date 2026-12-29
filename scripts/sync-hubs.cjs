const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const {
  HUB_MARKER_FILENAME,
  generateHubIndex,
  isGeneratedHubHtml,
  normalizeRelPath,
  resolveUniqueSubdir,
  resolveZipName
} = require('./generate-hub-index.cjs');

const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');
const configPath = path.join(rootDir, 'custom-hubs.config.json');
const manifestPath = path.join(__dirname, '.hubs-manifest.json');

const PROTECTED_PUBLIC_DIRS = new Set(['assets', 'icons', 'images']);

function normalizeComparePath(p) {
  let resolved = path.resolve(p);
  if (fs.existsSync(resolved)) {
    try {
      resolved = fs.realpathSync(resolved);
    } catch {
      // Keep path.resolve fallback if realpath fails
    }
  }
  return process.platform === 'win32' ? resolved.toLowerCase() : resolved;
}

function isSameOrAncestor(dirA, dirB) {
  const normA = normalizeComparePath(dirA);
  const normB = normalizeComparePath(dirB);
  const rel = path.relative(normA, normB);
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

function validatePublicDestination(rawPath, label) {
  if (typeof rawPath !== 'string') {
    throw new Error(`Invalid ${label}: path must be a non-empty string`);
  }
  const cleanPath = normalizeRelPath(rawPath);
  if (!cleanPath || cleanPath === '.') {
    throw new Error(`Invalid ${label}: path "${rawPath}" resolves to an empty destination`);
  }
  if (cleanPath.includes('\0')) {
    throw new Error(`Invalid ${label}: path contains null bytes`);
  }
  const segments = cleanPath.split('/');
  if (segments.some((seg) => !seg || seg === '.' || seg === '..')) {
    throw new Error(`Invalid ${label}: path "${rawPath}" contains invalid segments`);
  }

  const publicRoot = path.resolve(publicDir);
  const destDir = path.resolve(publicRoot, cleanPath);
  const rel = path.relative(publicRoot, destDir);
  if (!rel || rel === '.' || rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error(`Invalid ${label}: destination "${destDir}" escapes publicDir`);
  }

  const topSegment = rel.split(path.sep)[0].toLowerCase();
  if (PROTECTED_PUBLIC_DIRS.has(topSegment)) {
    throw new Error(`Invalid ${label}: destination "${cleanPath}" targets protected directory "${topSegment}"`);
  }

  return { cleanPath, destDir };
}

function validateChildPath(parentDir, relChild, label) {
  if (typeof relChild !== 'string' || !relChild.trim() || relChild.includes('\0')) {
    throw new Error(`Invalid ${label}: must be a non-empty string`);
  }
  const resolved = path.resolve(parentDir, relChild);
  const rel = path.relative(parentDir, resolved);
  if (!rel || rel === '.' || rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error(`Invalid ${label}: "${relChild}" escapes destination directory`);
  }
  return resolved;
}

function findGeneratedHubPaths(dir, baseDir = dir) {
  const found = [];
  if (!fs.existsSync(dir)) return found;

  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const fullPath = path.join(dir, entry.name);
    const relPath = path.relative(baseDir, fullPath).split(path.sep).join('/');
    const topSegment = relPath.split('/')[0].toLowerCase();
    if (PROTECTED_PUBLIC_DIRS.has(topSegment)) continue;

    const markerPath = path.join(fullPath, HUB_MARKER_FILENAME);
    const indexPath = path.join(fullPath, 'index.html');
    const hasMarker = fs.existsSync(markerPath);
    let hasGeneratedHtml = false;
    if (!hasMarker && fs.existsSync(indexPath) && fs.statSync(indexPath).isFile()) {
      try {
        hasGeneratedHtml = isGeneratedHubHtml(fs.readFileSync(indexPath, 'utf8'));
      } catch {
        hasGeneratedHtml = false;
      }
    }

    if (hasMarker || hasGeneratedHtml) {
      found.push(relPath);
    } else {
      found.push(...findGeneratedHubPaths(fullPath, baseDir));
    }
  }
  return found;
}

function copyDirectoryRecursive(src, dest, isRoot = true) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }
  const entries = fs.readdirSync(src, { withFileTypes: true });
  let count = 0;
  let deferredRootIndex = null;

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

    if (isRoot && entry.name === 'index.html' && entry.isFile()) {
      deferredRootIndex = srcEntry;
      continue;
    }

    if (entry.isDirectory()) {
      count += copyDirectoryRecursive(srcEntry, destEntry, false);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcEntry, destEntry);
      count++;
    }
  }

  // Keep user-provided root index.html in a separate download location so the hub page does not overwrite it
  if (deferredRootIndex) {
    const separateDir = resolveUniqueSubdir(dest, '_source');
    const separateDirPath = path.join(dest, separateDir);
    fs.mkdirSync(separateDirPath, { recursive: true });
    fs.copyFileSync(deferredRootIndex, path.join(separateDirPath, 'index.html'));
    count++;
  }

  return count;
}

function main() {
  if (!fs.existsSync(configPath)) {
    console.error('custom-hubs.config.json not found at:', configPath);
    process.exit(1);
  }

  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  const enabledHubs = (config.hubs || []).filter((h) => h.enabled !== false);

  // Validate every configured hub destination and source/destination pair before any deletion
  const validatedHubs = [];
  const activePathSet = new Set();

  for (const hub of enabledHubs) {
    const { cleanPath, destDir } = validatePublicDestination(hub.path, 'hub.path');
    const sourceRel = normalizeRelPath(hub.sourceDir !== undefined ? hub.sourceDir : cleanPath);
    if (!sourceRel || sourceRel === '.') {
      throw new Error(`Invalid hub "${cleanPath}": sourceDir resolves to repository root`);
    }
    const srcDir = path.resolve(rootDir, sourceRel);

    if (isSameOrAncestor(srcDir, destDir) || isSameOrAncestor(destDir, srcDir)) {
      throw new Error(
        `Invalid hub "${cleanPath}": sourceDir "${srcDir}" and destDir "${destDir}" cannot be equal or nested`
      );
    }

    const localMetaPath = path.join(srcDir, 'hub.json');
    let localMeta = {};
    if (fs.existsSync(localMetaPath)) {
      try {
        localMeta = JSON.parse(fs.readFileSync(localMetaPath, 'utf8'));
      } catch (err) {
        console.warn(`Warning: Could not parse ${localMetaPath}:`, err.message);
      }
    }

    const zipName = resolveZipName(hub, localMeta, cleanPath);
    const zipAliases = hub.zipAliases || [];
    validateChildPath(destDir, zipName, 'zipName');
    for (const alias of zipAliases) {
      if (alias && alias !== zipName) {
        validateChildPath(destDir, alias, 'zipAlias');
      }
    }

    activePathSet.add(cleanPath);
    validatedHubs.push({
      hub,
      cleanPath,
      sourceRel,
      srcDir,
      destDir,
      localMeta,
      zipName,
      zipAliases
    });
  }

  // Reconcile manifest ownership and checked-in generation markers, validating every stale path first
  let previousPaths = [];
  if (fs.existsSync(manifestPath)) {
    try {
      previousPaths = JSON.parse(fs.readFileSync(manifestPath, 'utf8')).paths || [];
    } catch {
      previousPaths = [];
    }
  }

  const candidateOwnedPaths = new Set([
    ...previousPaths,
    ...findGeneratedHubPaths(publicDir)
  ]);

  const staleDestinations = [];
  for (const oldPath of candidateOwnedPaths) {
    const { cleanPath: cleanOldPath, destDir: oldDest } = validatePublicDestination(oldPath, 'stale hub path');
    if (!activePathSet.has(cleanOldPath)) {
      staleDestinations.push({ cleanPath: cleanOldPath, destDir: oldDest });
    }
  }

  // All validations passed; now clean up stale hub outputs
  for (const { cleanPath: oldPath, destDir: oldDest } of staleDestinations) {
    if (
      fs.existsSync(oldDest) &&
      (fs.existsSync(path.join(oldDest, HUB_MARKER_FILENAME)) || fs.existsSync(path.join(oldDest, 'index.html')))
    ) {
      console.log(`Removing stale hub output directory public/${oldPath}/...`);
      fs.rmSync(oldDest, { recursive: true, force: true });
    }
  }

  // Sync each validated hub
  for (const item of validatedHubs) {
    const { hub, cleanPath, sourceRel, srcDir, destDir, localMeta, zipName, zipAliases } = item;

    if (!fs.existsSync(srcDir)) {
      console.warn(`Source directory "${sourceRel}" not found for hub "/${cleanPath}/", creating empty directory...`);
      fs.mkdirSync(srcDir, { recursive: true });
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
    if (copiedCount > 0) {
      const finalZipPath = validateChildPath(destDir, zipName, 'zipName');
      const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hub-zip-'));
      const tmpZipPath = path.join(tmpDir, 'archive.zip');

      if (isSameOrAncestor(destDir, tmpZipPath)) {
        fs.rmSync(tmpDir, { recursive: true, force: true });
        throw new Error(`Temporary archive path "${tmpZipPath}" must remain outside "${destDir}"`);
      }

      try {
        console.log(`Creating ZIP archive public/${cleanPath}/${zipName}...`);
        if (process.platform === 'win32') {
          const psScript = [
            'Add-Type -AssemblyName System.IO.Compression.FileSystem',
            '[System.IO.Compression.ZipFile]::CreateFromDirectory($env:HUB_ZIP_SRC, $env:HUB_ZIP_DEST, [System.IO.Compression.CompressionLevel]::Optimal, $false)'
          ].join('; ');
          execFileSync('powershell', ['-NoProfile', '-Command', psScript], {
            stdio: 'inherit',
            env: {
              ...process.env,
              HUB_ZIP_SRC: destDir,
              HUB_ZIP_DEST: tmpZipPath
            }
          });
        } else {
          execFileSync('zip', ['-r', tmpZipPath, '.'], {
            cwd: destDir,
            stdio: 'inherit'
          });
        }

        fs.mkdirSync(path.dirname(finalZipPath), { recursive: true });
        fs.copyFileSync(tmpZipPath, finalZipPath);

        for (const alias of zipAliases) {
          if (alias && alias !== zipName) {
            const aliasPath = validateChildPath(destDir, alias, 'zipAlias');
            fs.mkdirSync(path.dirname(aliasPath), { recursive: true });
            fs.copyFileSync(finalZipPath, aliasPath);
          }
        }
        console.log(`ZIP archive created successfully at public/${cleanPath}/${zipName}`);
      } catch (err) {
        console.warn(`Could not create ZIP archive for ${cleanPath}:`, err.message);
      } finally {
        fs.rmSync(tmpDir, { recursive: true, force: true });
      }
    }

    // Generate interactive index.html viewer
    generateHubIndex(hub, destDir, localMeta);
  }

  fs.writeFileSync(manifestPath, `${JSON.stringify({ paths: Array.from(activePathSet) }, null, 2)}\n`, 'utf8');
}

main();
