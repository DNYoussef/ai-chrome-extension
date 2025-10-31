/**
 * Script to fix beforeAll pattern in E2E tests
 * Removes beforeAll blocks and adds extensionId retrieval in each test
 */

const fs = require('fs');
const path = require('path');

const testFiles = [
  'tests/e2e/01-extension-loading.spec.js',
  'tests/e2e/02-popup-ui.spec.js',
  'tests/e2e/03-options-page.spec.js',
  'tests/e2e/04-content-script.spec.js',
  'tests/e2e/05-cache-system.spec.js',
  'tests/e2e/06-ai-integration.spec.js'
];

function fixFile(filePath) {
  console.log(`Fixing ${filePath}...`);

  let content = fs.readFileSync(filePath, 'utf8');

  // Remove beforeAll blocks that get extensionId
  content = content.replace(
    /\s+let extensionId;\s+test\.beforeAll\(async \(\{ context \}\) => \{[^}]+\}\);/g,
    ''
  );

  // Add extensionId retrieval in beforeEach where it's used
  content = content.replace(
    /test\.beforeEach\(async \(\{ page \}\) => \{/g,
    'test.beforeEach(async ({ page }) => {\n    const extensionId = await getExtensionId(page);'
  );

  // For tests that don't have beforeEach, add extensionId at start of test
  // This regex finds test functions that use extensionId but don't define it
  const testRegex = /test\(['"`]([^'"`]+)['"`], async \(\{ page \}\) => \{/g;
  const matches = [...content.matchAll(testRegex)];

  for (const match of matches) {
    const testStart = match.index + match[0].length;
    const nextLines = content.substring(testStart, testStart + 200);

    // Check if extensionId is used but not defined in first few lines
    if (nextLines.includes('extensionId') && !nextLines.includes('const extensionId')) {
      // Add extensionId retrieval
      const replacement = match[0] + '\n    const extensionId = await getExtensionId(page);';
      content = content.substring(0, match.index) + replacement + content.substring(match.index + match[0].length);
    }
  }

  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Fixed ${filePath}`);
}

for (const file of testFiles) {
  const fullPath = path.join(process.cwd(), file);
  if (fs.existsSync(fullPath)) {
    try {
      fixFile(fullPath);
    } catch (error) {
      console.error(`Error fixing ${file}:`, error.message);
    }
  } else {
    console.error(`File not found: ${fullPath}`);
  }
}

console.log('\nDone! Fixed all test files.');
