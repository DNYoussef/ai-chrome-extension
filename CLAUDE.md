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

## 💾 Memory System - Triple-Layer Semantic Search

**MCP Server**: `memory-triple` at `C:\Users\17175\Desktop\memory-mcp-triple-system`

### Quick Usage

**Store Memory:**
```javascript
mcp__memory_triple__memory_store {
  text: "Your context, decision, or note",
  metadata: {
    key: "chrome-ext/feature-name",
    namespace: "chrome-ext",
    layer: "mid_term"  // short_term | mid_term | long_term
  }
}
```

**Search Memory:**
```javascript
mcp__memory_triple__vector_search {
  query: "natural language question or topic",
  namespace: "chrome-ext",  // Optional: filter results
  limit: 5  // Optional: auto-adjusts by mode (5/15/25)
}
```

### Pre-Indexed Knowledge
- **104 Skills** - SOPs for workflows (`sparc/skills` namespace)
- **30 Slash Commands** - Quick access commands (`sparc/commands` namespace)
- **54+ Agents** - Specialized agent definitions (`sparc/agents` namespace)
- **319 files total** - 1,704 semantic chunks, <200ms search time

### Layers
- `short_term` (24h) - Temporary context
- `mid_term` (7d) - Feature decisions
- `long_term` (30d) - Core patterns

## 📚 Available Skills (104 SOPs)

Skills are Standard Operating Procedures - query memory to find the right one for your task.

### Core Three-Loop Skills ⭐
- `research-driven-planning` - Loop 1: Requirements & risk analysis
- `parallel-swarm-implementation` - Loop 2: Concurrent development
- `cicd-intelligent-recovery` - Loop 3: Testing & recovery

### Skill Categories

**Agent Development**: agent-creator, skill-creator-agent, micro-skill-creator, skill-builder, skill-forge

**AgentDB & Memory**: agentdb-vector-search, agentdb-memory-patterns, agentdb-learning, agentdb-optimization, agentdb-advanced, reasoningbank-agentdb, reasoningbank-intelligence

**Workflow Orchestration**: cascade-orchestrator, swarm-orchestration, swarm-advanced, stream-chain, slash-command-encoder, web-cli-teleport

**GitHub Integration**: github-workflow-automation, github-code-review, github-multi-repo, github-project-management, github-release-management

**Quality & Testing**: functionality-audit, theater-detection-audit, style-audit, verification-quality, code-review-assistant, production-readiness, quick-quality-check

**Testing Frameworks**: testing-quality, tdd-london-swarm, ml-training-debugger, debugging

**Performance & Optimization**: performance-analysis, performance, prompt-architect, intent-analyzer

**Security & Networking**: security, sandbox-configurator, network-security-setup

**Documentation & Planning**: documentation, interactive-planner, pptx-generation

**Specialized Development**: feature-dev-complete, sop-api-development, sop-code-review, sop-product-launch, smart-bug-fix, reverse-engineer-debug, i18n-automation

**Machine Learning**: ml-expert, ml-training-debugger, flow-nexus-neural

**Cloud & Platform**: flow-nexus-platform, flow-nexus-swarm, pair-programming

**Coordination**: hive-mind-advanced, hooks-automation

**Meta-Tools**: skill-gap-analyzer, token-budget-advisor, prompt-optimization-analyzer

**Utilities**: dependencies, utilities, specialized-tools

### Finding Skills

**Query by task:**
```javascript
mcp__memory_triple__vector_search {
  query: "How do I build a REST API?",
  namespace: "sparc/skills",
  limit: 5
}
```

**Browse manually:** `.claude/skills/`

## 📁 Project Structure

### Source Code
- `/src/background/` - Service worker (Manifest V3)
- `/src/content/` - Content scripts for page injection
- `/src/popup/` - Extension popup UI
- `/src/options/` - Settings/options page
- `/src/lib/` - Shared utilities

### Project Files
- `/tests/` - Test files (Jest with Chrome API mocks)
- `/docs/` - Project documentation
- `/config/` - Configuration files
- `/scripts/` - Build and utility scripts

### Hidden Files
- `/.claude/` - Skills (104), Commands (30), Agents (54+)
- `/.claude/docs/` - Scaffolding documentation (gitignored)
- `/scripts/memory-*.py` - Memory migration scripts (gitignored)

## 🔧 Available Commands

**SPARC Commands (14)**: `/sparc:ask`, `/sparc:code`, `/sparc:debug`, `/sparc:devops`, `/sparc:docs-writer`, `/sparc:integration`, `/sparc:mcp`, `/sparc:security-review`, `/sparc:sparc`, `/sparc:tutorial`, and more

**Categories (16)**: agents, analysis, automation, coordination, github, hive-mind, hooks, memory, monitoring, optimization, sparc, swarm, training, workflows

**List all commands:** `.claude/commands/`

---

## 🎯 Chrome Extension Project

### Overview

AI-powered Chrome extension using SPARC three-loop methodology for systematic development.

### Technology Stack
- **Manifest**: V3
- **Service Worker**: Background processing
- **Content Scripts**: Page interaction
- **Popup**: React-based UI
- **Testing**: Jest with Chrome API mocks
- **Memory**: Triple-layer semantic search

### Quick Setup

```bash
# Install dependencies
npm install

# Add MCP servers
claude mcp add claude-flow npx claude-flow@alpha mcp start
claude mcp add ruv-swarm npx ruv-swarm mcp start
claude mcp add memory-triple python C:/Users/17175/Desktop/memory-mcp-triple-system/src/mcp/stdio_server.py

# Build extension
npm run build
```

### Development Workflow

**1. Research Phase** (Loop 1)
```javascript
[Single Message]:
  // Query memory for existing patterns
  mcp__memory_triple__vector_search {
    query: "Chrome extension service worker patterns",
    namespace: "chrome-ext",
    limit: 10
  }

  // Use research-driven-planning skill
  Task("Research requirements", "Analyze Chrome extension requirements...", "researcher")
  Task("Technology selection", "Select optimal AI models and Chrome APIs", "researcher")
  Task("Risk analysis", "5x pre-mortem cycles for <3% failure confidence", "planner")
```

**2. Implementation Phase** (Loop 2)
```javascript
[Single Message]:
  // Batch all todos
  TodoWrite { todos: [
    {content: "Design service worker architecture", status: "in_progress", activeForm: "Designing architecture"},
    {content: "Implement background AI processing", status: "pending", activeForm: "Implementing AI processing"},
    {content: "Create popup UI", status: "pending", activeForm: "Creating popup"},
    {content: "Write tests (≥90% coverage)", status: "pending", activeForm: "Writing tests"},
    // ... 6-10 total todos
  ]}

  // Spawn all agents concurrently
  Task("Backend agent", "Build service worker with AI integration", "backend-dev")
  Task("UI agent", "Create popup and options UI", "coder")
  Task("Content agent", "Implement page injection logic", "coder")
  Task("Test agent", "Write comprehensive tests", "tester")
  Task("Review agent", "Code review and theater detection", "reviewer")

  // All file operations together
  Write "src/background/service-worker.js"
  Write "src/popup/popup.html"
  Write "tests/background.test.js"
```

**3. Recovery Phase** (Loop 3)
```javascript
[Single Message]:
  Task("Run tests", "Execute full test suite with theater detection", "tester")
  Task("Failure analysis", "Root cause analysis if failures occur", "code-analyzer")
  Task("Auto-repair", "Fix issues and re-test", "coder")
  Task("Quality validation", "Ensure 100% test success", "production-validator")
```

### Memory Integration

**Store architectural decisions:**
```javascript
mcp__memory_triple__memory_store {
  text: "Service worker uses chrome.runtime.sendMessage for content script communication. Message format: {type, payload, id}",
  metadata: {
    key: "chrome-ext/arch/messaging-pattern",
    namespace: "chrome-ext",
    layer: "long_term"
  }
}
```

**Store implementation notes:**
```javascript
mcp__memory_triple__memory_store {
  text: "AI API endpoint: https://api.anthropic.com/v1/messages. Rate limit: 50 req/min. Implements exponential backoff.",
  metadata: {
    key: "chrome-ext/features/ai-integration",
    namespace: "chrome-ext",
    layer: "mid_term"
  }
}
```

**Query for guidance:**
```javascript
mcp__memory_triple__vector_search {
  query: "How should I handle Chrome extension errors in service worker?",
  namespace: "chrome-ext",
  limit: 5
}
```

### Manifest V3 Guidelines

**Service Workers:**
- No DOM access (use content scripts)
- Event-driven lifecycle (may terminate)
- Use chrome.storage for persistence
- Message passing for communication

**Message Passing:**
```javascript
// Content script → Service worker
chrome.runtime.sendMessage({type: 'PROCESS_TEXT', payload: text});

// Service worker → Content script
chrome.tabs.sendMessage(tabId, {type: 'RESULT', payload: result});
```

**Permissions:**
```json
{
  "permissions": ["storage", "activeTab"],
  "host_permissions": ["https://api.anthropic.com/*"]
}
```

### Testing Requirements

- **≥90% code coverage** mandatory
- Mock Chrome APIs (see `tests/setup.js`)
- Test message passing scenarios
- Integration tests for full workflows
- **Theater detection** - validate real functionality (not mocks)

### Build Commands

```bash
npm run build          # Development build
npm run test           # Run Jest tests
npm run test:coverage  # Coverage report
npm run lint           # ESLint
npm run typecheck      # TypeScript (if used)
npm run package        # Create .crx file
```

### Performance Targets

- **2.5-4x faster** development than traditional approach
- **<3% failure rate** in production
- **≥90% test coverage** requirement
- **0% theater** - All features genuinely implemented
- **<200ms** memory search response time

### AI Integration Best Practices

1. **Rate Limiting**: Implement exponential backoff
2. **Caching**: Store AI responses in chrome.storage
3. **Error Handling**: Graceful degradation
4. **Privacy**: Never send sensitive data without consent
5. **Tokens**: Never hardcode API keys (use chrome.storage)

### Agent Coordination

Every agent MUST use hooks for coordination:

```bash
# Before task
npx claude-flow@alpha hooks pre-task --description "[task]"

# During task
npx claude-flow@alpha hooks post-edit --file "[file]" --memory-key "chrome-ext/[feature]"

# After task
npx claude-flow@alpha hooks post-task --task-id "[task]"
```

### File Organization Rules

**NEVER save to root. Use:**
- Implementation → `/src/[background|content|popup|options|lib]/`
- Tests → `/tests/`
- Documentation → `/docs/`
- Config → `/config/`
- Utilities → `/scripts/`

**Examples → `/examples/` (optional)**

---

## 📖 Resources

- **Skills**: `.claude/skills/` - 104 SOPs for workflows
- **Commands**: `.claude/commands/` - 30 quick-access commands
- **Agents**: `.claude/agents/` - 54+ specialized agents
- **Project Docs**: `docs/SPARC.md`, `docs/ARCHITECTURE.md`
- **Scaffolding**: `.claude/docs/` - Setup documentation (hidden)

## 🎓 Quick Start

1. **Learn SPARC**: Run `/sparc:tutorial`
2. **Query skills**: `mcp__memory_triple__vector_search` with your task
3. **Use three loops**: Research → Implement → Recover
4. **Batch operations**: All related work in one message
5. **Store decisions**: Use memory MCP for future reference

---

**Remember**: Skills are SOPs. Query memory to find the right workflow for your task. Keep Chrome extension code in `/src/`, tests in `/tests/`, docs in `/docs/`.
