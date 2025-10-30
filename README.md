# AI Chrome Extension - SPARC Three-Loop System

A Chrome extension powered by AI using the **ruv-sparc-three-loop-system** architecture for production-ready development with explicit SOPs.

## 🎯 Overview

This extension leverages the SPARC methodology with a three-loop system:

1. **Research Loop** - 6-agent research with self-consistency validation
2. **Implementation Loop** - Parallel swarm execution with dynamic agent selection
3. **Recovery Loop** - Intelligent CI/CD debugging with distributed consensus

## 🚀 Features

- **104+ Skills** - Composable workflows as explicit SOPs
- **86+ Agents** - Specialized agents across 9 categories
- **138 Commands** - Ergonomic slash commands for development
- **Theater Detection** - Multi-agent consensus prevents fake implementations
- **<3% Failure Rate** - Production-ready quality standards

## 📁 Project Structure

```
ai-chrome-extension/
├── src/
│   ├── background/       # Service worker and background scripts
│   ├── content/         # Content scripts injected into pages
│   ├── popup/           # Extension popup UI
│   ├── options/         # Options/settings page
│   └── lib/             # Shared libraries and utilities
├── docs/                # Documentation
├── config/              # Configuration files
├── tests/               # Test files
├── scripts/             # Build and utility scripts
└── examples/            # Usage examples
```

## 🛠️ Setup

### Prerequisites

- Node.js 18+ and npm
- Claude Code CLI installed
- MCP servers configured (claude-flow required)

### Installation

```bash
# Install dependencies
npm install

# Set up MCP servers
claude mcp add claude-flow npx claude-flow@alpha mcp start

# Optional: Enhanced coordination
claude mcp add ruv-swarm npx ruv-swarm mcp start

# Optional: Cloud features
claude mcp add flow-nexus npx flow-nexus@latest mcp start
```

### Development

```bash
# Build extension
npm run build

# Run tests
npm run test

# Watch mode for development
npm run dev

# Run SPARC workflows
npm run sparc:tdd "<feature>"
npm run sparc:pipeline "<task>"
```

## 📋 SPARC Workflow

### Development Phases

1. **Specification** - Requirements analysis
   ```bash
   npx claude-flow sparc run spec-pseudocode "<task>"
   ```

2. **Pseudocode** - Algorithm design
   ```bash
   npx claude-flow sparc run spec-pseudocode "<task>"
   ```

3. **Architecture** - System design
   ```bash
   npx claude-flow sparc run architect "<task>"
   ```

4. **Refinement** - TDD implementation
   ```bash
   npx claude-flow sparc tdd "<feature>"
   ```

5. **Completion** - Integration
   ```bash
   npx claude-flow sparc run integration "<task>"
   ```

## 🤖 Available Agents

### Core Development
- `coder` - Implementation specialist
- `reviewer` - Code review and quality
- `tester` - Comprehensive testing
- `planner` - Task orchestration
- `researcher` - Deep research

### Specialized
- `backend-dev` - Backend API development
- `ml-developer` - Machine learning features
- `security-manager` - Security audits
- `performance-analyzer` - Performance optimization

See [CLAUDE.md](./CLAUDE.md) for full agent list (54 total).

## 🔧 Loading the Extension

1. Build the extension: `npm run build`
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode"
4. Click "Load unpacked"
5. Select the `ai-chrome-extension` directory

## 📚 Documentation

- [Architecture Guide](./docs/ARCHITECTURE.md)
- [API Reference](./docs/API.md)
- [Development Guide](./docs/DEVELOPMENT.md)
- [SPARC Methodology](./docs/SPARC.md)

## 🎯 Performance

- **2.5-4x faster** development delivery
- **<3% failure rate** in production
- **≥90% test coverage** requirement
- **0% theater** - No fake implementations

## 🤝 Contributing

This project uses the SPARC three-loop system. Before contributing:

1. Review [CLAUDE.md](./CLAUDE.md) for development standards
2. Run `npm run sparc:modes` to see available workflows
3. Use `npm run sparc:tdd` for new features
4. Ensure all tests pass with `npm test`

## 📄 License

MIT

## 🔗 Resources

- [ruv-sparc-three-loop-system](https://github.com/DNYoussef/ruv-sparc-three-loop-system)
- [Claude Flow](https://github.com/ruvnet/claude-flow)
- [Chrome Extension API](https://developer.chrome.com/docs/extensions/mv3/)
