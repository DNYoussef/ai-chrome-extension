# Architecture Guide

## Overview

This Chrome extension follows the **SPARC three-loop system** architecture for production-ready development with AI capabilities.

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Chrome Extension                          │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌─────────────┐    ┌──────────────┐    ┌──────────────┐   │
│  │   Popup UI  │◄──►│ Background   │◄──►│   Content    │   │
│  │             │    │ Service      │    │   Scripts    │   │
│  │  (popup.js) │    │ Worker       │    │              │   │
│  └─────────────┘    └──────────────┘    └──────────────┘   │
│                            │                                 │
│                            ▼                                 │
│                     ┌──────────────┐                        │
│                     │  AI API      │                        │
│                     │  Integration │                        │
│                     └──────────────┘                        │
│                                                               │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
            ┌──────────────────────────────┐
            │    SPARC Three-Loop System   │
            ├──────────────────────────────┤
            │ 1. Research Loop             │
            │ 2. Implementation Loop       │
            │ 3. Recovery Loop             │
            └──────────────────────────────┘
```

## Components

### 1. Popup UI (`src/popup/`)
- **Purpose**: User interface for the extension
- **Files**:
  - `popup.html` - UI structure
  - `popup.js` - User interaction logic
- **Responsibilities**:
  - Accept user input
  - Display AI processing results
  - Communicate with background script
  - Manage UI state

### 2. Background Service Worker (`src/background/`)
- **Purpose**: Background processing and AI integration
- **Files**:
  - `service-worker.js` - Main background script
- **Responsibilities**:
  - Handle AI API calls
  - Manage extension lifecycle
  - Process messages from content scripts and popup
  - Store and retrieve settings
  - Create context menus

### 3. Content Scripts (`src/content/`)
- **Purpose**: Interact with web pages
- **Files**:
  - `content-script.js` - Page interaction logic
- **Responsibilities**:
  - Extract page content
  - Highlight text
  - Process page metadata
  - Communicate with background script

### 4. Options Page (`src/options/`)
- **Purpose**: Extension configuration
- **Files**:
  - `options.html` - Settings UI
  - `options.js` - Settings management
- **Responsibilities**:
  - Manage API keys
  - Configure AI settings
  - Set user preferences

## SPARC Three-Loop Integration

### Loop 1: Research-Driven Planning
**Skill**: `research-driven-planning`

Used for:
- Requirements analysis
- Technology selection
- API integration planning
- Risk mitigation (5x pre-mortem cycles)

**Agents**:
- `researcher` - Analyze requirements
- `planner` - Create implementation plans
- `system-architect` - Design architecture

### Loop 2: Parallel Swarm Implementation
**Skill**: `parallel-swarm-implementation`

Used for:
- Concurrent feature development
- Specialized agent coordination
- Theater detection and validation

**Agents**:
- `backend-dev` - Service worker implementation
- `coder` - UI and content script development
- `tester` - Test creation (≥90% coverage)
- `reviewer` - Code quality review

### Loop 3: CI/CD Intelligent Recovery
**Skill**: `cicd-intelligent-recovery`

Used for:
- Automated testing
- Failure analysis and recovery
- Quality validation
- Deployment readiness

**Agents**:
- `tester` - Execute test suites
- `code-analyzer` - Root cause analysis
- `production-validator` - Deployment validation

## Message Flow

### Popup → Background
```javascript
chrome.runtime.sendMessage({
  type: 'AI_PROCESS',
  data: { text: 'user input' }
});
```

### Content Script → Background
```javascript
chrome.runtime.sendMessage({
  type: 'PROCESS_PAGE',
  data: { url, title, content }
});
```

### Background → AI API
```javascript
async function processWithAI(data, settings) {
  const response = await fetch(API_ENDPOINT, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${settings.apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      prompt: data.text,
      max_tokens: settings.maxTokens
    })
  });
  return response.json();
}
```

## Storage Architecture

### Chrome Storage Sync
```javascript
{
  apiKey: 'encrypted-api-key',
  settings: {
    apiProvider: 'openai',
    maxTokens: 1000,
    autoProcess: false,
    showNotifications: false,
    enableHooks: false
  }
}
```

### Chrome Storage Local
```javascript
{
  lastInput: 'user text',
  lastResult: {...},
  lastProcessed: '2024-01-01T00:00:00Z'
}
```

## Security Considerations

1. **API Key Storage**
   - Stored in Chrome's sync storage (encrypted)
   - Never exposed to content scripts
   - Only accessible by background script

2. **Content Security Policy**
   - No inline scripts
   - Strict CSP in manifest
   - Safe message passing

3. **Permissions**
   - Minimal required permissions
   - Explicit host permissions
   - User consent for sensitive operations

## Performance Optimization

1. **Lazy Loading**
   - Load content scripts only when needed
   - Defer non-critical operations

2. **Caching**
   - Cache AI responses when appropriate
   - Store user preferences locally

3. **Debouncing**
   - Debounce API calls
   - Batch operations when possible

## Testing Strategy

### Unit Tests
```bash
npm test
```

Test files located in `tests/`:
- `background.test.js` - Background script tests
- `popup.test.js` - Popup UI tests
- `content.test.js` - Content script tests

### Integration Tests
- Test message passing
- Test AI API integration
- Test storage operations

### Coverage Requirements
- **≥90% code coverage** mandatory
- **0% theater** - All features genuinely implemented

## Deployment

### Build Process
```bash
npm run build
```

### Package for Distribution
```bash
npm run package
```

### Chrome Web Store
1. Build extension
2. Create ZIP archive
3. Upload to Chrome Web Store
4. Submit for review

## Extensibility

### Adding New Features
1. Use Research Loop for planning
2. Implement with Implementation Loop
3. Validate with Recovery Loop
4. Maintain ≥90% test coverage

### Adding New AI Providers
1. Update `options.html` with provider option
2. Implement API integration in `service-worker.js`
3. Add provider-specific configuration
4. Test thoroughly

## Monitoring and Analytics

### Performance Metrics
- API response times
- Error rates
- User engagement
- Token usage

### Error Tracking
- Log errors to console
- Store error history
- Implement retry logic
- User-friendly error messages

## Resources

- [Chrome Extension API](https://developer.chrome.com/docs/extensions/mv3/)
- [SPARC Methodology](./SPARC.md)
- [Development Guide](./DEVELOPMENT.md)
