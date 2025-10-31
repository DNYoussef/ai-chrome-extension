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

# Add MCP servers (Required)
claude mcp add claude-flow npx claude-flow@alpha mcp start
claude mcp add ruv-swarm npx ruv-swarm mcp start

# Add Memory MCP server (Required for semantic search)
# Location: C:\Users\17175\Desktop\memory-mcp-triple-system
claude mcp add memory-triple python C:/Users/17175/Desktop/memory-mcp-triple-system/src/mcp/stdio_server.py

# Build extension
npm run build
```

## 💾 Memory System - memory-mcp-triple-system

### Triple-Layer Memory Architecture

**Location**: `C:\Users\17175\Desktop\memory-mcp-triple-system`

The project uses a sophisticated triple-layer memory system with semantic vector search:

1. **Short-term Memory**: 24-hour retention (immediate context)
2. **Mid-term Memory**: 7-day retention (recent work)
3. **Long-term Memory**: 30-day retention (persistent knowledge)

### Mode-Aware Context Adaptation

The system automatically detects your working mode and adjusts result counts:

- **Execution Mode** (5 results): Quick, focused answers for implementation
- **Planning Mode** (15 results): Comprehensive context for architectural decisions
- **Brainstorming Mode** (25 results): Extensive exploration of possibilities

### Memory MCP Tools

**Available via MCP (memory-triple server):**

#### Store Memory
```javascript
mcp__memory_triple__memory_store {
  text: "Important context or decision",
  metadata: {
    key: "feature/authentication",
    namespace: "chrome-ext",
    layer: "mid_term"  // short_term | mid_term | long_term
  }
}
```

#### Semantic Vector Search
```javascript
mcp__memory_triple__vector_search {
  query: "How do I implement service worker authentication?",
  namespace: "chrome-ext",  // Optional: filter by namespace
  limit: 5  // Optional: defaults to mode-aware (5/15/25)
}
```

**Example Queries:**
- "SPARC methodology for Chrome extensions"
- "parallel swarm implementation patterns"
- "service worker message passing"
- "theater detection testing"

### CLI Usage (Direct Scripts)

```bash
# Store memory
cd C:/Users/17175/Desktop/memory-mcp-triple-system
python scripts/memory-store.py \
  --key "chrome-ext/feature-name" \
  --value "Implementation notes..." \
  --namespace "chrome-ext" \
  --layer "mid_term"

# Search memory
python scripts/memory-search.py \
  --query "service worker patterns" \
  --namespace "chrome-ext" \
  --limit 5 \
  --verbose
```

### Pre-Indexed Documentation

**319 files indexed** with 1,704 semantic chunks:
- **104 Skills** (`sparc/skills` namespace)
- **30 Slash Commands** (`sparc/commands` namespace)
- **54+ Agent Definitions** (`sparc/agents` namespace)

**Relevance Scores**: 0.50-0.64 (excellent semantic matching)
**Query Performance**: <200ms after model load

### Memory Best Practices

1. **Use Namespaces**: Organize by feature (`chrome-ext/auth`, `chrome-ext/popup`)
2. **Layer Selection**:
   - `short_term`: Temporary notes, current task context
   - `mid_term`: Feature decisions, architectural choices
   - `long_term`: Core patterns, reusable solutions
3. **Semantic Queries**: Use natural language questions
4. **Mode Awareness**: System auto-detects and adjusts result count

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

**Scaffolding Files (Hidden):**
- `/.claude/docs/` - Setup documentation (PHASE-*.md, MEMORY-MIGRATION-*.md)
- `/scripts/memory-*.py` - Memory migration scripts (gitignored)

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

## 🎯 Agent Categories (54+ Total)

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

## 📚 Complete Skills Library (104 Skills)

### Core Three-Loop Skills ⭐
- `research-driven-planning` - Loop 1: Requirements analysis with 5x pre-mortem
- `parallel-swarm-implementation` - Loop 2: Concurrent multi-agent development
- `cicd-intelligent-recovery` - Loop 3: Automated testing & failure recovery

### Agent Development
- `agent-creator` - Create optimized agent prompts with 4-phase SOP methodology
- `skill-creator-agent` - Create skills tied to specialist agents
- `micro-skill-creator` - Create atomic, focused skills
- `skill-builder` - Generate skill templates with YAML frontmatter
- `skill-forge` - Advanced skill creation with evidence-based patterns

### AgentDB & Memory
- `agentdb-vector-search` - Semantic vector search for document retrieval
- `agentdb-memory-patterns` - Persistent memory patterns for stateful agents
- `agentdb-learning` - Train AI learning plugins with 9 RL algorithms
- `agentdb-optimization` - Performance optimization (4-32x memory reduction)
- `agentdb-advanced` - Advanced features (QUIC sync, multi-database)
- `reasoningbank-agentdb` - Adaptive learning with trajectory tracking
- `reasoningbank-intelligence` - Pattern recognition & strategy optimization

### Workflow Orchestration
- `cascade-orchestrator` - Coordinate multi-skill workflows with pipelines
- `swarm-orchestration` - Complex task decomposition and swarm coordination
- `swarm-advanced` - Dynamic topology switching and self-organizing behaviors
- `stream-chain` - Chain agent pipelines with sequential processing
- `slash-command-encoder` - Create ergonomic slash commands
- `web-cli-teleport` - Bridge web and CLI environments

### GitHub Integration
- `github-workflow-automation` - Intelligent CI/CD pipelines with swarm coordination
- `github-code-review` - Comprehensive PR review with multi-agent swarm
- `github-multi-repo` - Multi-repository coordination and architecture
- `github-project-management` - Issue tracking with swarm coordination
- `github-release-management` - Automated versioning and deployment

### Quality & Testing
- `functionality-audit` - Validate code works through sandbox testing
- `theater-detection-audit` - Detect fake/mock implementations
- `style-audit` - Comprehensive code quality auditing
- `verification-quality` - Multi-layer quality verification
- `code-review-assistant` - Comprehensive PR review with specialized reviewers
- `production-readiness` - Pre-deployment validation checklist
- `quick-quality-check` - Lightning-fast parallel quality check

### Testing Frameworks
- `testing-quality` - Comprehensive testing framework
- `tdd-london-swarm` - Mock-driven TDD with London School
- `ml-training-debugger` - Debug ML model training issues
- `debugging` - Systematic debugging with root cause analysis

### Performance & Optimization
- `performance-analysis` - Bottleneck detection and optimization
- `performance` - Performance profiling and analysis
- `prompt-architect` - Optimize prompts with evidence-based techniques
- `intent-analyzer` - Advanced intent interpretation with cognitive science

### Security & Networking
- `security` - Security analysis and vulnerability scanning
- `sandbox-configurator` - Configure sandbox security boundaries
- `network-security-setup` - Network isolation with trusted domains

### Documentation & Planning
- `documentation` - Automated documentation generation
- `interactive-planner` - Gather requirements through structured questions
- `pptx-generation` - Enterprise-grade PowerPoint deck generation

### Specialized Development
- `feature-dev-complete` - Complete feature lifecycle (research → deployment)
- `sop-api-development` - Backend API development orchestration
- `sop-code-review` - Pull request review orchestration
- `sop-product-launch` - Product release orchestration
- `smart-bug-fix` - Intelligent bug fixing with pattern analysis
- `reverse-engineer-debug` - Reverse engineering and debugging
- `i18n-automation` - Internationalization automation

### Machine Learning
- `ml-expert` - ML model development specialist
- `ml-training-debugger` - Training pipeline debugging
- `flow-nexus-neural` - Distributed neural network training

### Cloud & Platform
- `flow-nexus-platform` - Flow Nexus platform management
- `flow-nexus-swarm` - Cloud-based AI swarm deployment
- `pair-programming` - AI-assisted pair programming with multiple modes

### Coordination Patterns
- `hive-mind-advanced` - Queen-led multi-agent coordination
- `hooks-automation` - Automated coordination with intelligent hooks

### Meta-Tools
- `skill-gap-analyzer` - Analyze missing skills in workflow
- `token-budget-advisor` - Manage token budget optimization
- `prompt-optimization-analyzer` - Analyze and improve prompts

### Specialized Tools
- `dependencies` - Dependency mapping and analysis
- `utilities` - General-purpose utilities
- `specialized-tools` - Domain-specific tool collection

## 🔧 Slash Commands (30 Total)

### SPARC Commands (`/sparc:*`)
- `/sparc:ask` - Task formulation guide
- `/sparc:code` - Auto-coder with TDD
- `/sparc:debug` - Systematic debugging
- `/sparc:devops` - DevOps automation
- `/sparc:docs-writer` - Documentation generation
- `/sparc:integration` - System integration
- `/sparc:mcp` - MCP integration
- `/sparc:post-deployment-monitoring-mode` - Post-launch monitoring
- `/sparc:refinement-optimization-mode` - Code optimization
- `/sparc:security-review` - Security auditing
- `/sparc:sparc` - SPARC orchestrator
- `/sparc:spec-pseudocode` - Specification writing
- `/sparc:supabase-admin` - Supabase database management
- `/sparc:tutorial` - SPARC onboarding

### Claude Flow Commands
- `/claude-flow-help` - Show commands and usage
- `/claude-flow-memory` - Interact with memory system
- `/claude-flow-swarm` - Coordinate multi-agent swarms

### Other Categories
- **Agents** - Agent management commands
- **Analysis** - Code and performance analysis
- **Automation** - Workflow automation
- **Coordination** - Multi-agent coordination
- **GitHub** - GitHub integration commands
- **Hive Mind** - Collective intelligence coordination
- **Hooks** - Hook automation commands
- **Memory** - Memory management (legacy, use MCP instead)
- **Monitoring** - System monitoring
- **Optimization** - Performance optimization
- **Swarm** - Swarm orchestration
- **Training** - Neural training commands
- **Workflows** - Workflow management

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

# Use memory MCP for semantic storage
mcp__memory_triple__memory_store {
  text: "Decision: Using Manifest V3 service workers",
  metadata: {
    key: "chrome-ext/architecture/service-worker",
    namespace: "chrome-ext",
    layer: "long_term"
  }
}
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

### Memory Integration for Chrome Extension

**Store Extension Decisions:**
```javascript
// Architecture decisions
mcp__memory_triple__memory_store {
  text: "Service worker uses chrome.runtime.sendMessage for content script communication",
  metadata: {
    key: "chrome-ext/arch/messaging",
    namespace: "chrome-ext",
    layer: "long_term"
  }
}

// Feature implementation notes
mcp__memory_triple__memory_store {
  text: "AI processing endpoint: https://api.anthropic.com/v1/messages",
  metadata: {
    key: "chrome-ext/features/ai-endpoint",
    namespace: "chrome-ext",
    layer: "mid_term"
  }
}
```

**Query Extension Knowledge:**
```javascript
// Find patterns
mcp__memory_triple__vector_search {
  query: "How should service worker handle AI API errors?",
  namespace: "chrome-ext",
  limit: 5
}

// Research SPARC skills
mcp__memory_triple__vector_search {
  query: "SPARC three-loop system for Chrome extensions",
  namespace: "sparc/skills",
  limit: 10
}
```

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
- **<200ms memory search** - Semantic queries (after model load)

## 🎓 Learning Resources

### Getting Started
1. Read `/sparc:tutorial` - Complete SPARC onboarding
2. Review `docs/SPARC.md` - Three-loop methodology
3. Check `docs/ARCHITECTURE.md` - Chrome extension architecture
4. Study `.claude/docs/README.md` - Scaffolding documentation

### Memory System Deep Dive
- `.claude/docs/PHASE-3-COMPLETE.md` - Documentation ingestion
- `.claude/docs/PHASE-5-COMPLETE.md` - System testing results
- `C:\Users\17175\Desktop\memory-mcp-triple-system\README.md` - Full system docs

### Skill Discovery

**Query the skill database:**
```javascript
mcp__memory_triple__vector_search {
  query: "skill for building REST APIs",
  namespace: "sparc/skills",
  limit: 5
}
```

**Browse skills manually:**
- `.claude/skills/` - All 104 skills organized by category
- `.claude/commands/` - All 30 slash commands

## Support

- **Documentation**: [docs/](./docs/)
- **SPARC Guide**: [docs/SPARC.md](./docs/SPARC.md)
- **GitHub**: [ruv-sparc-three-loop-system](https://github.com/DNYoussef/ruv-sparc-three-loop-system)
- **Memory System**: `C:\Users\17175\Desktop\memory-mcp-triple-system`
- **Scaffolding Docs**: `.claude/docs/` (setup/migration documentation)

---

**Remember**:
1. **Research** → **Implement** → **Recover** (Three-loop system)
2. **Query Memory** before starting (avoid duplicating work)
3. **Store Decisions** in semantic memory (for future reference)
4. **Batch Operations** in single messages (maximum parallelization)
