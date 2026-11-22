const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const rootDir = path.resolve(__dirname, '..');
const srcRojiDir = path.join(rootDir, 'roji');
const destRojiDir = path.join(rootDir, 'public', 'roji');

if (!fs.existsSync(srcRojiDir)) {
  console.error('Source roji directory not found at:', srcRojiDir);
  process.exit(1);
}

if (!fs.existsSync(destRojiDir)) {
  fs.mkdirSync(destRojiDir, { recursive: true });
}

// Clean out existing files in public/roji/ to remove any stale DIP files
console.log('Cleaning public/roji/ directory...');
const existingDestFiles = fs.readdirSync(destRojiDir);
for (const file of existingDestFiles) {
  const filePath = path.join(destRojiDir, file);
  try {
    if (fs.statSync(filePath).isFile()) {
      fs.unlinkSync(filePath);
    }
  } catch (e) {
    // ignore
  }
}

console.log('Syncing files from roji/ to public/roji/...');
const files = fs.readdirSync(srcRojiDir);

let copiedCount = 0;
for (const file of files) {
  if (file.endsWith('.ipynb')) continue;
  const srcFile = path.join(srcRojiDir, file);
  const destFile = path.join(destRojiDir, file);
  const stat = fs.statSync(srcFile);

  if (stat.isFile()) {
    fs.copyFileSync(srcFile, destFile);
    copiedCount++;
  }
}
console.log(`Copied ${copiedCount} files to public/roji/`);

// Create ZIP bundle of all files
try {
  const primaryZip = path.join(destRojiDir, 'neural_networks_practical.zip');
  console.log('Creating ZIP archive of roji folder...');
  if (process.platform === 'win32') {
    // Windows PowerShell Compress-Archive
    execSync(`powershell -NoProfile -Command "Compress-Archive -Path '${srcRojiDir}\\*' -DestinationPath '${primaryZip}' -Force"`, { stdio: 'inherit' });
  } else {
    // Unix zip
    execSync(`cd "${srcRojiDir}" && zip -r "${primaryZip}" ./*`, { stdio: 'inherit' });
  }
  // Create compatibility copies
  fs.copyFileSync(primaryZip, path.join(destRojiDir, 'nn_practical_programs.zip'));
  fs.copyFileSync(primaryZip, path.join(destRojiDir, 'dip_practical_programs.zip'));
  console.log('ZIP archive created successfully at public/roji/neural_networks_practical.zip');
} catch (err) {
  console.warn('Could not create ZIP archive via CLI command, skipping ZIP creation:', err.message);
}

// Generate the interactive folder index HTML
console.log('Generating public/roji/index.html directory viewer...');
require('./generate-roji-index.cjs');
