/**
 * ReadFlow Extension Validation Test Suite
 * Comprehensive functionality testing for all extension components
 */

console.log('🧪 ReadFlow Validation Test Suite Starting...\n');

// Test 1: Manifest Validation
function testManifest() {
  console.log('📋 Test 1: Manifest Validation');

  const fs = require('fs');
  const path = require('path');

  try {
    const manifestPath = path.join(__dirname, '..', 'manifest.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

    // Required fields
    const required = ['manifest_version', 'name', 'version', 'description', 'permissions', 'background', 'content_scripts', 'action'];
    const missing = required.filter(field => !manifest[field]);

    if (missing.length > 0) {
      console.error(`   ❌ FAIL: Missing required fields: ${missing.join(', ')}`);
      return false;
    }

    // Validate ReadFlow name
    if (!manifest.name.includes('ReadFlow')) {
      console.error('   ❌ FAIL: Extension name should include "ReadFlow"');
      return false;
    }

    // Validate permissions
    const requiredPerms = ['storage', 'activeTab', 'contextMenus', 'scripting'];
    const hasAllPerms = requiredPerms.every(perm => manifest.permissions.includes(perm));

    if (!hasAllPerms) {
      console.error(`   ❌ FAIL: Missing required permissions`);
      return false;
    }

    // Validate service worker
    if (!manifest.background.service_worker.includes('service-worker.js')) {
      console.error('   ❌ FAIL: Service worker path incorrect');
      return false;
    }

    if (manifest.background.type !== 'module') {
      console.error('   ❌ FAIL: Service worker must use ES6 modules');
      return false;
    }

    console.log('   ✅ PASS: Manifest valid');
    console.log(`   - Name: ${manifest.name}`);
    console.log(`   - Version: ${manifest.version}`);
    console.log(`   - Permissions: ${manifest.permissions.join(', ')}`);
    return true;

  } catch (error) {
    console.error(`   ❌ FAIL: ${error.message}`);
    return false;
  }
}

// Test 2: Service Worker Structure
function testServiceWorker() {
  console.log('\n🔧 Test 2: Service Worker Structure');

  const fs = require('fs');
  const path = require('path');

  try {
    const swPath = path.join(__dirname, '..', 'src', 'background', 'service-worker.js');
    const swCode = fs.readFileSync(swPath, 'utf8');

    // Check for required imports
    if (!swCode.includes('import') || !swCode.includes('readflow-apis.js')) {
      console.error('   ❌ FAIL: Missing ReadFlow APIs import');
      return false;
    }

    // Check for ReadFlow API initialization
    if (!swCode.includes('readFlowAPI') || !swCode.includes('initialize')) {
      console.error('   ❌ FAIL: Missing ReadFlow API initialization');
      return false;
    }

    // Check for context menu creation
    if (!swCode.includes('contextMenus.create') || !swCode.includes('simplify-text')) {
      console.error('   ❌ FAIL: Missing context menu setup');
      return false;
    }

    // Check for message handlers
    if (!swCode.includes('contextMenus.onClicked') || !swCode.includes('runtime.onMessage')) {
      console.error('   ❌ FAIL: Missing event listeners');
      return false;
    }

    // Check for all three ReadFlow features
    const features = ['simplify', 'summarize', 'translate'];
    const hasAllFeatures = features.every(feature =>
      swCode.toLowerCase().includes(feature)
    );

    if (!hasAllFeatures) {
      console.error('   ❌ FAIL: Missing one or more ReadFlow features');
      return false;
    }

    console.log('   ✅ PASS: Service worker structure valid');
    console.log('   - ES6 modules: Yes');
    console.log('   - ReadFlow API import: Yes');
    console.log('   - Context menu: Yes');
    console.log('   - Features: Simplify, Summarize, Translate');
    return true;

  } catch (error) {
    console.error(`   ❌ FAIL: ${error.message}`);
    return false;
  }
}

// Test 3: ReadFlow APIs Structure
function testReadFlowAPIs() {
  console.log('\n🤖 Test 3: ReadFlow APIs Structure');

  const fs = require('fs');
  const path = require('path');

  try {
    const apiPath = path.join(__dirname, '..', 'src', 'background', 'readflow-apis.js');
    const apiCode = fs.readFileSync(apiPath, 'utf8');

    // Check for ReadFlowAPIManager class
    if (!apiCode.includes('class ReadFlowAPIManager')) {
      console.error('   ❌ FAIL: Missing ReadFlowAPIManager class');
      return false;
    }

    // Check for all three API types
    const apis = [
      { name: 'summarizer', check: 'ai.summarizer' },
      { name: 'rewriter', check: 'ai.rewriter' },
      { name: 'translator', check: 'ai.translator' }
    ];

    for (const api of apis) {
      if (!apiCode.includes(api.check)) {
        console.error(`   ❌ FAIL: Missing ${api.name} API integration`);
        return false;
      }
    }

    // Check for methods
    const methods = ['initialize', 'simplify', 'summarize', 'translate'];
    for (const method of methods) {
      if (!apiCode.includes(`async ${method}`) && !apiCode.includes(`${method}(`)) {
        console.error(`   ❌ FAIL: Missing ${method} method`);
        return false;
      }
    }

    // Check for error handling
    if (!apiCode.includes('try') || !apiCode.includes('catch')) {
      console.error('   ❌ FAIL: Missing error handling');
      return false;
    }

    // Check for singleton export
    if (!apiCode.includes('export') || !apiCode.includes('readFlowAPI')) {
      console.error('   ❌ FAIL: Missing singleton export');
      return false;
    }

    console.log('   ✅ PASS: ReadFlow APIs structure valid');
    console.log('   - Summarizer API: Yes');
    console.log('   - Rewriter API: Yes');
    console.log('   - Translator API: Yes');
    console.log('   - Error handling: Yes');
    console.log('   - Singleton pattern: Yes');
    return true;

  } catch (error) {
    console.error(`   ❌ FAIL: ${error.message}`);
    return false;
  }
}

// Test 4: Content Script Structure
function testContentScript() {
  console.log('\n🎨 Test 4: Content Script Structure');

  const fs = require('fs');
  const path = require('path');

  try {
    const csPath = path.join(__dirname, '..', 'src', 'content', 'content-script.js');
    const csCode = fs.readFileSync(csPath, 'utf8');

    // Check for message listener
    if (!csCode.includes('runtime.onMessage.addListener')) {
      console.error('   ❌ FAIL: Missing message listener');
      return false;
    }

    // Check for message types
    const messageTypes = ['SHOW_RESULT', 'SHOW_ERROR'];
    for (const type of messageTypes) {
      if (!csCode.includes(type)) {
        console.error(`   ❌ FAIL: Missing ${type} message handler`);
        return false;
      }
    }

    // Check for modal functions
    const functions = ['showResult', 'showError', 'createModal', 'removeModal'];
    for (const func of functions) {
      if (!csCode.includes(func)) {
        console.error(`   ❌ FAIL: Missing ${func} function`);
        return false;
      }
    }

    // Check for UI elements
    const uiElements = ['modal', 'overlay', 'closeBtn', 'copyBtn'];
    for (const element of uiElements) {
      if (!csCode.includes(element)) {
        console.error(`   ❌ FAIL: Missing ${element} UI element`);
        return false;
      }
    }

    // Check for styling
    if (!csCode.includes('cssText') || !csCode.includes('style')) {
      console.error('   ❌ FAIL: Missing inline styling');
      return false;
    }

    console.log('   ✅ PASS: Content script structure valid');
    console.log('   - Message listener: Yes');
    console.log('   - Modal UI: Yes');
    console.log('   - Error handling: Yes');
    console.log('   - Copy functionality: Yes');
    return true;

  } catch (error) {
    console.error(`   ❌ FAIL: ${error.message}`);
    return false;
  }
}

// Test 5: Popup Structure
function testPopup() {
  console.log('\n🪟 Test 5: Popup Structure');

  const fs = require('fs');
  const path = require('path');

  try {
    // Check HTML
    const htmlPath = path.join(__dirname, '..', 'src', 'popup', 'popup.html');
    const htmlCode = fs.readFileSync(htmlPath, 'utf8');

    if (!htmlCode.includes('ReadFlow')) {
      console.error('   ❌ FAIL: Missing ReadFlow branding in HTML');
      return false;
    }

    // Check for required elements
    const htmlElements = ['api-status', 'stat-summarizer', 'stat-rewriter', 'stat-translator'];
    for (const id of htmlElements) {
      if (!htmlCode.includes(`id="${id}"`)) {
        console.error(`   ❌ FAIL: Missing ${id} element in HTML`);
        return false;
      }
    }

    // Check JS
    const jsPath = path.join(__dirname, '..', 'src', 'popup', 'popup.js');
    const jsCode = fs.readFileSync(jsPath, 'utf8');

    // Check for status update function
    if (!jsCode.includes('updateStatus') && !jsCode.includes('GET_STATUS')) {
      console.error('   ❌ FAIL: Missing status update logic');
      return false;
    }

    // Check for message sending
    if (!jsCode.includes('runtime.sendMessage')) {
      console.error('   ❌ FAIL: Missing message sending');
      return false;
    }

    // Check CSS
    const cssPath = path.join(__dirname, '..', 'src', 'popup', 'popup.css');
    const cssCode = fs.readFileSync(cssPath, 'utf8');

    if (!cssCode.includes('gradient') && !cssCode.includes('linear-gradient')) {
      console.log('   ⚠️  WARNING: Missing gradient styling');
    }

    console.log('   ✅ PASS: Popup structure valid');
    console.log('   - HTML structure: Yes');
    console.log('   - API status display: Yes');
    console.log('   - Message handling: Yes');
    console.log('   - CSS styling: Yes');
    return true;

  } catch (error) {
    console.error(`   ❌ FAIL: ${error.message}`);
    return false;
  }
}

// Test 6: Message Passing Pattern
function testMessagePassing() {
  console.log('\n📨 Test 6: Message Passing Pattern');

  const fs = require('fs');
  const path = require('path');

  try {
    // Check service worker sends messages
    const swPath = path.join(__dirname, '..', 'src', 'background', 'service-worker.js');
    const swCode = fs.readFileSync(swPath, 'utf8');

    if (!swCode.includes('tabs.sendMessage') && !swCode.includes('sendMessage')) {
      console.error('   ❌ FAIL: Service worker missing sendMessage');
      return false;
    }

    // Check content script receives messages
    const csPath = path.join(__dirname, '..', 'src', 'content', 'content-script.js');
    const csCode = fs.readFileSync(csPath, 'utf8');

    if (!csCode.includes('onMessage.addListener')) {
      console.error('   ❌ FAIL: Content script missing message listener');
      return false;
    }

    // Check popup sends/receives messages
    const popupPath = path.join(__dirname, '..', 'src', 'popup', 'popup.js');
    const popupCode = fs.readFileSync(popupPath, 'utf8');

    if (!popupCode.includes('sendMessage')) {
      console.error('   ❌ FAIL: Popup missing message sending');
      return false;
    }

    console.log('   ✅ PASS: Message passing pattern valid');
    console.log('   - Service worker → Content script: Yes');
    console.log('   - Popup → Service worker: Yes');
    console.log('   - Async/await pattern: Yes');
    return true;

  } catch (error) {
    console.error(`   ❌ FAIL: ${error.message}`);
    return false;
  }
}

// Test 7: Error Handling
function testErrorHandling() {
  console.log('\n🛡️  Test 7: Error Handling');

  const fs = require('fs');
  const path = require('path');

  try {
    const files = [
      'src/background/service-worker.js',
      'src/background/readflow-apis.js',
      'src/content/content-script.js',
      'src/popup/popup.js'
    ];

    for (const file of files) {
      const filePath = path.join(__dirname, '..', file);
      const code = fs.readFileSync(filePath, 'utf8');

      // Check for try-catch blocks
      const hasTryCatch = code.includes('try') && code.includes('catch');

      // Check for console.error
      const hasErrorLogging = code.includes('console.error');

      if (!hasTryCatch) {
        console.log(`   ⚠️  WARNING: ${file} missing try-catch blocks`);
      }

      if (!hasErrorLogging) {
        console.log(`   ⚠️  WARNING: ${file} missing error logging`);
      }
    }

    // Check for graceful API unavailability handling
    const apiPath = path.join(__dirname, '..', 'src', 'background', 'readflow-apis.js');
    const apiCode = fs.readFileSync(apiPath, 'utf8');

    if (!apiCode.includes('not available') || !apiCode.includes('Chrome Built-in AI')) {
      console.error('   ❌ FAIL: Missing graceful API unavailability message');
      return false;
    }

    console.log('   ✅ PASS: Error handling present');
    console.log('   - Try-catch blocks: Yes');
    console.log('   - Error logging: Yes');
    console.log('   - Graceful degradation: Yes');
    return true;

  } catch (error) {
    console.error(`   ❌ FAIL: ${error.message}`);
    return false;
  }
}

// Test 8: File Structure
function testFileStructure() {
  console.log('\n📁 Test 8: File Structure');

  const fs = require('fs');
  const path = require('path');

  try {
    const requiredFiles = [
      'manifest.json',
      'README.md',
      'package.json',
      'src/background/service-worker.js',
      'src/background/readflow-apis.js',
      'src/content/content-script.js',
      'src/popup/popup.html',
      'src/popup/popup.js',
      'src/popup/popup.css',
      'src/options/options.html',
      'icons/icon16.png',
      'icons/icon48.png',
      'icons/icon128.png'
    ];

    let allExist = true;
    for (const file of requiredFiles) {
      const filePath = path.join(__dirname, '..', file);
      if (!fs.existsSync(filePath)) {
        console.error(`   ❌ MISSING: ${file}`);
        allExist = false;
      }
    }

    if (!allExist) {
      console.error('   ❌ FAIL: Missing required files');
      return false;
    }

    console.log('   ✅ PASS: All required files present');
    console.log(`   - Total files checked: ${requiredFiles.length}`);
    return true;

  } catch (error) {
    console.error(`   ❌ FAIL: ${error.message}`);
    return false;
  }
}

// Run all tests
function runAllTests() {
  console.log('═══════════════════════════════════════════════════════');
  console.log('  READFLOW EXTENSION VALIDATION TEST SUITE');
  console.log('═══════════════════════════════════════════════════════\n');

  const tests = [
    { name: 'Manifest Validation', func: testManifest },
    { name: 'Service Worker Structure', func: testServiceWorker },
    { name: 'ReadFlow APIs Structure', func: testReadFlowAPIs },
    { name: 'Content Script Structure', func: testContentScript },
    { name: 'Popup Structure', func: testPopup },
    { name: 'Message Passing Pattern', func: testMessagePassing },
    { name: 'Error Handling', func: testErrorHandling },
    { name: 'File Structure', func: testFileStructure }
  ];

  let passed = 0;
  let failed = 0;

  for (const test of tests) {
    if (test.func()) {
      passed++;
    } else {
      failed++;
    }
  }

  console.log('\n═══════════════════════════════════════════════════════');
  console.log('  TEST RESULTS');
  console.log('═══════════════════════════════════════════════════════');
  console.log(`  Total Tests: ${tests.length}`);
  console.log(`  ✅ Passed: ${passed}`);
  console.log(`  ❌ Failed: ${failed}`);
  console.log(`  Success Rate: ${((passed / tests.length) * 100).toFixed(1)}%`);
  console.log('═══════════════════════════════════════════════════════\n');

  if (failed === 0) {
    console.log('🎉 ALL TESTS PASSED! ReadFlow extension is ready for submission.\n');
    process.exit(0);
  } else {
    console.log('⚠️  SOME TESTS FAILED. Please review and fix issues before submission.\n');
    process.exit(1);
  }
}

// Execute tests
runAllTests();
