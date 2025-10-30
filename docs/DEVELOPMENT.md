# Development Guide

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- Chrome browser
- Claude Code CLI
- Git

### Initial Setup

```bash
# Clone or navigate to project
cd ai-chrome-extension

# Install dependencies
npm install

# Set up MCP servers (required for SPARC)
claude mcp add claude-flow npx claude-flow@alpha mcp start

# Optional: Enhanced coordination
claude mcp add ruv-swarm npx ruv-swarm mcp start

# Build extension
npm run build
```

### Loading the Extension

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (top right)
3. Click "Load unpacked"
4. Select the `ai-chrome-extension` directory
5. The extension icon should appear in your toolbar

## Development Workflow

### SPARC Three-Loop Process

#### 1. Research Loop (Planning)

For new features, start with research:

```bash
# Run research-driven planning
npx claude-flow sparc run spec-pseudocode "Add sentiment analysis feature"

# Or use the skill directly via Claude Code
# /sparc:spec-pseudocode "Add sentiment analysis feature"
```

**What happens:**
- 6 research agents analyze requirements
- Self-consistency validation
- Technology selection with evidence
- Risk mitigation (5x pre-mortem cycles)
- <3% failure confidence target

#### 2. Implementation Loop (Development)

Implement with parallel swarm execution:

```bash
# Run TDD workflow
npm run sparc:tdd "sentiment analysis"

# Or run full pipeline
npm run sparc:pipeline "Add sentiment analysis with UI and tests"
```

**What happens:**
- Dynamic agent selection (from 86+ agents)
- Parallel implementation across components
- Theater detection and validation
- Real-time code generation
- Continuous integration

#### 3. Recovery Loop (Testing & Validation)

Validate and fix issues:

```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage

# Lint code
npm run lint
```

**What happens:**
- Automated test execution
- Root cause analysis of failures
- Intelligent auto-repair
- 100% test success requirement
- Deployment readiness validation

## File Structure

```
ai-chrome-extension/
├── src/
│   ├── background/
│   │   └── service-worker.js      # Background processing
│   ├── content/
│   │   └── content-script.js      # Page interaction
│   ├── popup/
│   │   ├── popup.html             # Popup UI
│   │   └── popup.js               # Popup logic
│   ├── options/
│   │   ├── options.html           # Settings UI
│   │   └── options.js             # Settings logic
│   └── lib/
│       └── utils.js               # Shared utilities
├── tests/
│   ├── background.test.js
│   ├── popup.test.js
│   └── content.test.js
├── docs/
│   ├── ARCHITECTURE.md
│   ├── DEVELOPMENT.md
│   └── SPARC.md
├── config/
│   └── jest.config.js
├── scripts/
│   ├── build.js
│   └── package.js
├── manifest.json                  # Extension manifest
├── package.json
└── CLAUDE.md                      # Claude Code config
```

## Coding Standards

### File Organization
- **NEVER** save working files to root
- Use appropriate subdirectories
- Keep files under 500 lines
- Separate concerns clearly

### Code Style
```javascript
// Use modern JavaScript
const processText = async (text) => {
  try {
    const result = await callAI(text);
    return result;
  } catch (error) {
    console.error('Processing error:', error);
    throw error;
  }
};

// Use descriptive names
const extractMainContent = () => { /* ... */ };

// Document complex functions
/**
 * Process page content using AI
 * @param {Object} data - Page data
 * @returns {Promise<Object>} Processed result
 */
async function processPageContent(data) {
  // Implementation
}
```

### Testing Standards
- **≥90% code coverage** required
- Test all message passing scenarios
- Mock Chrome APIs
- Include integration tests
- **0% theater** - validate real functionality

```javascript
// Example test
describe('Background Service Worker', () => {
  test('should process AI request', async () => {
    const data = { text: 'test input' };
    const result = await handleAIProcessing(data);

    expect(result.success).toBe(true);
    expect(result.result).toBeDefined();
  });
});
```

## Common Tasks

### Adding a New Feature

1. **Research Phase**
```bash
npx claude-flow sparc run spec-pseudocode "Your feature description"
```

2. **Implementation Phase**
```bash
npm run sparc:tdd "Your feature"
```

3. **Testing Phase**
```bash
npm test
npm run test:coverage
```

### Debugging

#### Background Script
```javascript
// In service-worker.js
console.log('Debug info:', data);

// View in Chrome DevTools:
// chrome://extensions/ → Details → Inspect views: service worker
```

#### Content Script
```javascript
// In content-script.js
console.log('Content script debug:', data);

// View in page's DevTools console
```

#### Popup
```javascript
// In popup.js
console.log('Popup debug:', data);

// Right-click popup → Inspect
```

### Environment Variables

Create `.env` file (not committed to git):
```bash
# AI API Configuration
OPENAI_API_KEY=your-key-here
ANTHROPIC_API_KEY=your-key-here

# Development
NODE_ENV=development
DEBUG=true
```

Load in code:
```javascript
// For development builds only
const apiKey = process.env.OPENAI_API_KEY;
```

## SPARC Agent Usage

### When to Use Which Agent

#### Planning & Research
```bash
# Use 'planner' for task breakdown
Task("Plan feature", "Break down sentiment analysis into tasks", "planner")

# Use 'researcher' for technology selection
Task("Research AI models", "Find best sentiment analysis APIs", "researcher")
```

#### Implementation
```bash
# Use 'backend-dev' for service worker
Task("Implement API", "Build AI processing in service worker", "backend-dev")

# Use 'coder' for UI
Task("Build UI", "Create sentiment display in popup", "coder")

# Use 'code-analyzer' for architecture
Task("Review architecture", "Analyze message passing design", "code-analyzer")
```

#### Testing & Quality
```bash
# Use 'tester' for test creation
Task("Write tests", "Create comprehensive test suite ≥90%", "tester")

# Use 'reviewer' for code review
Task("Review code", "Check quality and theater detection", "reviewer")

# Use 'production-validator' for deployment
Task("Validate", "Ensure production readiness", "production-validator")
```

## Performance Optimization

### Lazy Loading
```javascript
// Load content script only when needed
chrome.scripting.executeScript({
  target: { tabId: tab.id },
  files: ['src/content/content-script.js']
});
```

### Caching
```javascript
// Cache AI responses
const cache = new Map();

async function getCachedResult(key) {
  if (cache.has(key)) {
    return cache.get(key);
  }

  const result = await processWithAI(key);
  cache.set(key, result);
  return result;
}
```

### Debouncing
```javascript
// Debounce API calls
const debounce = (fn, delay) => {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => fn(...args), delay);
  };
};

const debouncedProcess = debounce(processText, 500);
```

## Build and Deployment

### Development Build
```bash
npm run dev
# Watches for changes and rebuilds
```

### Production Build
```bash
npm run build
# Creates optimized build
```

### Create Distribution Package
```bash
npm run package
# Creates ZIP file for Chrome Web Store
```

### Publishing to Chrome Web Store

1. **Prepare**
   - Update version in `manifest.json`
   - Run full test suite
   - Build production version
   - Create screenshots and promotional images

2. **Package**
   ```bash
   npm run package
   ```

3. **Upload**
   - Go to [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)
   - Upload ZIP file
   - Fill in store listing details
   - Submit for review

## Troubleshooting

### Extension Not Loading
- Check `manifest.json` syntax
- Verify all file paths exist
- Check browser console for errors
- Reload extension after changes

### AI API Not Working
- Verify API key in settings
- Check network requests in DevTools
- Review background script logs
- Check API rate limits

### Tests Failing
```bash
# Run with verbose output
npm test -- --verbose

# Run specific test
npm test -- background.test.js

# Update snapshots if needed
npm test -- -u
```

## Best Practices

### Security
- Never commit API keys
- Use `.env` for secrets
- Validate all user input
- Sanitize content before processing

### Performance
- Minimize API calls
- Cache when appropriate
- Use lazy loading
- Debounce user actions

### Code Quality
- Follow ESLint rules
- Write meaningful tests
- Document complex logic
- Keep functions small and focused

### SPARC Workflow
- Always use Research Loop for new features
- Implement with parallel agents
- Validate with Recovery Loop
- Maintain ≥90% test coverage
- Ensure 0% theater (real implementations)

## Resources

- [Chrome Extension API Docs](https://developer.chrome.com/docs/extensions/mv3/)
- [SPARC Architecture](./ARCHITECTURE.md)
- [SPARC Methodology](./SPARC.md)
- [ruv-sparc-three-loop-system](https://github.com/DNYoussef/ruv-sparc-three-loop-system)
- [Claude Flow Documentation](https://github.com/ruvnet/claude-flow)

## Getting Help

### Documentation
- Check [ARCHITECTURE.md](./ARCHITECTURE.md) for system design
- Review [SPARC.md](./SPARC.md) for methodology details
- See examples in `examples/` directory

### SPARC Commands
```bash
# List available modes
npm run sparc:modes

# Get mode info
npx claude-flow sparc info <mode>

# Run specific mode
npx claude-flow sparc run <mode> "<task>"
```

### Community
- GitHub Issues: Report bugs and request features
- Discussions: Ask questions and share ideas
