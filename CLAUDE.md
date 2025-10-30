# Claude Code Configuration - AI Chrome Extension

## 🚨 CRITICAL: CONCURRENT EXECUTION & FILE MANAGEMENT

**ABSOLUTE RULES**:
1. ALL operations MUST be concurrent/parallel in a single message
2. **NEVER save working files, text/mds and tests to the root folder**
3. ALWAYS organize files in appropriate subdirectories
4. **USE CLAUDE CODE'S TASK TOOL** for spawning agents concurrently

### ⚡ GOLDEN RULE: "1 MESSAGE = ALL RELATED OPERATIONS"

**MANDATORY PATTERNS:**
- **TodoWrite**: ALWAYS batch ALL todos in ONE call (5-10+ todos minimum)
- **Task tool**: ALWAYS spawn ALL agents in ONE message with full instructions
- **File operations**: ALWAYS batch ALL reads/writes/edits in ONE message
- **Bash commands**: ALWAYS batch ALL terminal operations in ONE message

## Project Overview

Chrome extension with AI capabilities using **SPARC three-loop system**:

1. **Research Loop** (`research-driven-planning` skill)
2. **Implementation Loop** (`parallel-swarm-implementation` skill)
3. **Recovery Loop** (`cicd-intelligent-recovery` skill)

## 🚀 Quick Setup

```bash
# Install dependencies
npm install

# Add MCP servers
claude mcp add claude-flow npx claude-flow@alpha mcp start
claude mcp add ruv-swarm npx ruv-swarm mcp start

# Build extension
npm run build
```

## SPARC Commands

### Core Workflows
```bash
# Full TDD workflow
npm run sparc:tdd "<feature>"

# Pipeline processing
npm run sparc:pipeline "<task>"

# List all modes
npm run sparc:modes

# Specific mode execution
npx claude-flow sparc run <mode> "<task>"
```

## 📁 File Organization

**NEVER save to root folder. Use these directories:**

- `/src/background/` - Service worker, background logic
- `/src/content/` - Content scripts for page injection
- `/src/popup/` - Extension popup UI
- `/src/options/` - Settings/options page
- `/src/lib/` - Shared utilities and libraries
- `/tests/` - All test files
- `/docs/` - Documentation and guides
- `/config/` - Configuration files
- `/scripts/` - Build and utility scripts
- `/examples/` - Usage examples

## 🤖 Three-Loop System Integration

### Loop 1: Research-Driven Planning

**Skill**: `research-driven-planning`

```javascript
// Use for: Requirements analysis, technology selection, risk mitigation
[Single Message]:
  Task("Research requirements", "Analyze Chrome extension requirements and AI integration patterns", "researcher")
  Task("Technology selection", "Select optimal AI models and Chrome APIs", "researcher")
  Task("Risk analysis", "5x pre-mortem cycles for <3% failure confidence", "planner")
```

### Loop 2: Parallel Swarm Implementation

**Skill**: `parallel-swarm-implementation`

```javascript
// Use for: Concurrent development with specialized agents
[Single Message]:
  Task("Backend implementation", "Build background service worker with AI integration", "backend-dev")
  Task("UI development", "Create popup and options UI", "coder")
  Task("Content script", "Implement page injection logic", "coder")
  Task("Testing", "Write comprehensive tests (≥90% coverage)", "tester")
  Task("Code review", "Review all implementations for quality", "reviewer")
```

### Loop 3: CI/CD Intelligent Recovery

**Skill**: `cicd-intelligent-recovery`

```javascript
// Use for: Automated testing, failure recovery, deployment validation
[Single Message]:
  Task("Run tests", "Execute full test suite with theater detection", "tester")
  Task("Failure analysis", "Root cause analysis of any failures", "code-analyzer")
  Task("Auto-repair", "Fix issues and re-test automatically", "coder")
  Task("Quality validation", "Ensure 100% test success before deployment", "production-validator")
```

## 🎯 Agent Categories (54 Total)

### Core Development
`coder`, `reviewer`, `tester`, `planner`, `researcher`

### Chrome Extension Specialists
`backend-dev` (service worker), `mobile-dev` (responsive UI), `api-docs` (API documentation)

### Quality & Testing
`tdd-london-swarm`, `production-validator`, `code-analyzer`

### Performance
`perf-analyzer`, `performance-benchmarker`

### Coordination
`hierarchical-coordinator`, `mesh-coordinator`, `adaptive-coordinator`, `collective-intelligence-coordinator`

## 🔄 Concurrent Execution Pattern

### ✅ CORRECT: Everything in ONE Message

```javascript
[Single Message - Complete Feature Development]:
  // 1. TodoWrite with 8-10 todos
  TodoWrite { todos: [
    {content: "Research Chrome Extension Manifest V3", status: "in_progress", activeForm: "Researching Manifest V3"},
    {content: "Design service worker architecture", status: "pending", activeForm: "Designing service worker"},
    {content: "Implement background AI processing", status: "pending", activeForm: "Implementing AI processing"},
    {content: "Create popup UI components", status: "pending", activeForm: "Creating popup UI"},
    {content: "Build content script injection", status: "pending", activeForm: "Building content injection"},
    {content: "Write unit tests (≥90% coverage)", status: "pending", activeForm: "Writing unit tests"},
    {content: "Integration testing", status: "pending", activeForm: "Running integration tests"},
    {content: "Theater detection validation", status: "pending", activeForm: "Validating implementation"},
    {content: "Documentation and examples", status: "pending", activeForm: "Creating documentation"}
  ]}

  // 2. Spawn ALL agents concurrently
  Task("Research agent", "Analyze Chrome Extension Manifest V3 and AI integration patterns", "researcher")
  Task("Architect agent", "Design service worker and message passing architecture", "system-architect")
  Task("Backend agent", "Implement background service worker with AI calls", "backend-dev")
  Task("UI agent", "Create popup and options page with React", "coder")
  Task("Content agent", "Build content scripts for page interaction", "coder")
  Task("Test agent", "Write comprehensive tests with ≥90% coverage", "tester")
  Task("Review agent", "Code review and theater detection", "reviewer")

  // 3. All file operations together
  Write "src/background/service-worker.js"
  Write "src/popup/popup.html"
  Write "src/popup/popup.js"
  Write "src/content/content-script.js"
  Write "tests/background.test.js"
  Write "tests/popup.test.js"
```

### ❌ WRONG: Multiple Messages
```javascript
Message 1: TodoWrite (single todo)
Message 2: Task("agent 1")
Message 3: Task("agent 2")
Message 4: Write "file.js"
// This breaks parallelization!
```

## 📋 Agent Coordination Protocol

Every agent spawned via Task tool MUST use hooks:

**BEFORE Work:**
```bash
npx claude-flow@alpha hooks pre-task --description "[task]"
npx claude-flow@alpha hooks session-restore --session-id "chrome-ext-[id]"
```

**DURING Work:**
```bash
npx claude-flow@alpha hooks post-edit --file "[file]" --memory-key "chrome-ext/[agent]/[step]"
npx claude-flow@alpha hooks notify --message "[progress update]"
```

**AFTER Work:**
```bash
npx claude-flow@alpha hooks post-task --task-id "[task]"
npx claude-flow@alpha hooks session-end --export-metrics true
```

## Chrome Extension Specific Guidelines

### Manifest V3 Best Practices
- Use service workers instead of background pages
- Implement message passing for communication
- Handle async operations properly
- Respect Chrome's security policies

### AI Integration
- Implement rate limiting for AI API calls
- Cache responses when appropriate
- Handle errors gracefully
- Respect user privacy

### Testing Requirements
- **≥90% code coverage** mandatory
- Test all message passing scenarios
- Mock Chrome APIs in tests
- Include integration tests
- **Theater detection** - validate real functionality

## Build and Deployment

```bash
# Development build
npm run build

# Run all tests
npm run test

# Run with coverage
npm run test:coverage

# Lint code
npm run lint

# Type checking
npm run typecheck

# Package for distribution
npm run package
```

## Performance Targets

- **2.5-4x faster** than traditional development
- **<3% failure rate** in production
- **≥90% test coverage** requirement
- **0% theater** - All features must be genuinely implemented

## Support

- Documentation: [docs/](./docs/)
- SPARC Guide: [docs/SPARC.md](./docs/SPARC.md)
- GitHub: [ruv-sparc-three-loop-system](https://github.com/DNYoussef/ruv-sparc-three-loop-system)

---

**Remember**: Research → Implement → Recover. Use the three-loop system for all development!
