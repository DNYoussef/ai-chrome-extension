/**
 * Create Submission Package for Chrome AI Challenge 2025
 * Packages extension files into readflow-submission.zip
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('📦 Creating ReadFlow submission package...\n');

const rootDir = path.join(__dirname, '..');
const outputFile = path.join(rootDir, 'readflow-submission.zip');

// Remove old package if exists
if (fs.existsSync(outputFile)) {
  fs.unlinkSync(outputFile);
  console.log('🗑️  Removed old submission package');
}

// Files and directories to include
const includePatterns = [
  'manifest.json',
  'icons/**/*',
  'src/**/*.js',
  'src/**/*.html',
  'src/**/*.css'
];

// Create zip using PowerShell (Windows)
try {
  console.log('📦 Creating zip archive...');

  // Use PowerShell Compress-Archive
  const files = [
    'manifest.json',
    'icons',
    'src'
  ];

  const filesArg = files.join(',');
  const command = `powershell -Command "Compress-Archive -Path ${filesArg} -DestinationPath readflow-submission.zip -Force"`;

  execSync(command, {
    cwd: rootDir,
    stdio: 'inherit'
  });

  console.log('\n✅ Submission package created successfully!\n');

  // Get file size
  const stats = fs.statSync(outputFile);
  const sizeKB = (stats.size / 1024).toFixed(1);

  console.log('═══════════════════════════════════════════════════════');
  console.log('  READFLOW SUBMISSION PACKAGE');
  console.log('═══════════════════════════════════════════════════════');
  console.log(`  File: readflow-submission.zip`);
  console.log(`  Size: ${sizeKB} KB`);
  console.log(`  Location: ${outputFile}`);
  console.log('═══════════════════════════════════════════════════════\n');
  console.log('🎉 Ready for Devpost submission!');

} catch (error) {
  console.error('❌ Error creating submission package:', error.message);
  process.exit(1);
}
