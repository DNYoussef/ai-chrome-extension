/**
 * Build script for Chrome extension
 */

const fs = require('fs');
const path = require('path');

console.log('🔨 Building AI Chrome Extension...');

// Create build directory
const buildDir = path.join(__dirname, '..', 'dist');
if (!fs.existsSync(buildDir)) {
  fs.mkdirSync(buildDir, { recursive: true });
}

// Copy manifest
console.log('📋 Copying manifest.json...');
fs.copyFileSync(
  path.join(__dirname, '..', 'manifest.json'),
  path.join(buildDir, 'manifest.json')
);

// Copy source files
console.log('📁 Copying source files...');
const srcDir = path.join(__dirname, '..', 'src');
copyRecursive(srcDir, path.join(buildDir, 'src'));

// Create icons directory (placeholder)
console.log('🎨 Creating icons directory...');
const iconsDir = path.join(buildDir, 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

console.log('✅ Build complete!');
console.log(`📦 Output: ${buildDir}`);

/**
 * Copy directory recursively
 */
function copyRecursive(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }

  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}
