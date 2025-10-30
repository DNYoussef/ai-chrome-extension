# SPARC Methodology Guide

## Overview

**SPARC** stands for **Specification, Pseudocode, Architecture, Refinement, Completion** - a systematic methodology for software development enhanced with the **three-loop system** for production-ready results.

## The Three-Loop System

This project implements the **ruv-sparc-three-loop-system** architecture:

```
┌──────────────────────────────────────────────────────────┐
│                    Loop 1: Research                      │
│  ┌────────────────────────────────────────────────────┐ │
│  │ • 6-agent research with consensus                  │ │
│  │ • Self-consistency validation                      │ │
│  │ • 5x pre-mortem risk mitigation                    │ │
│  │ • <3% failure confidence                           │ │
│  └────────────────────────────────────────────────────┘ │
└─────────────────────┬────────────────────────────────────┘
                      │ Validated Plan
                      ▼
┌──────────────────────────────────────────────────────────┐
│                Loop 2: Implementation                     │
│  ┌────────────────────────────────────────────────────┐ │
│  │ • Dynamic agent selection (86+ agents)             │ │
│  │ • Parallel swarm execution                         │ │
│  │ • Theater detection & validation                   │ │
│  │ • Real-time code generation                        │ │
│  └────────────────────────────────────────────────────┘ │
└─────────────────────┬────────────────────────────────────┘
                      │ Implementation
                      ▼
┌──────────────────────────────────────────────────────────┐
│                   Loop 3: Recovery                        │
│  ┌────────────────────────────────────────────────────┐ │
│  │ • Automated test execution                         │ │
│  │ • Root cause analysis                              │ │
│  │ • Intelligent auto-repair                          │ │
│  │ • 100% test success requirement                    │ │
│  └────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────┘
```

## Loop 1: Research-Driven Planning

**Skill**: `research-driven-planning`

### Purpose
Thoroughly analyze requirements and plan implementation with minimal risk.

### Process

1. **Requirements Analysis**
   ```bash
   npx claude-flow sparc run spec-pseudocode "Feature description"
   ```

   Agents used:
   - `researcher` (6x) - Analyze from different angles
   - `planner` - Synthesize findings
   - `system-architect` - Design approach

2. **Technology Selection**
   - Evidence-based decision making
   - Best practices research
   - API/library evaluation
   - Performance considerations

3. **Risk Mitigation**
   - 5x pre-mortem cycles
   - Failure scenario analysis
   - Mitigation strategies
   - <3% failure confidence target

4. **Output**
   - Detailed specification
   - Pseudocode algorithms
   - Architecture diagrams
   - Risk assessment

### Example Usage

```bash
# Research a new feature
npx claude-flow sparc run spec-pseudocode "Add real-time translation to content scripts"

# What you get:
# - Specification document
# - Translation API comparison
# - Architecture design
# - Risk analysis
# - Implementation roadmap
```

## Loop 2: Parallel Swarm Implementation

**Skill**: `parallel-swarm-implementation`

### Purpose
Implement features using specialized agents working in parallel with theater detection.

### Process

1. **Agent Selection**
   ```bash
   npm run sparc:tdd "Feature description"
   ```

   The system automatically selects from 86+ agents:
   - `backend-dev` - Service worker implementation
   - `coder` - UI and content scripts
   - `ml-developer` - AI integration
   - `tester` - Test creation
   - `reviewer` - Code review

2. **Parallel Execution**
   - Agents work concurrently
   - Shared memory coordination
   - Real-time progress tracking
   - Conflict resolution

3. **Theater Detection**
   - Multi-agent consensus validation
   - Actual code execution verification
   - No fake implementations allowed
   - 0% theater requirement

4. **Output**
   - Production-ready code
   - Comprehensive tests (≥90% coverage)
   - Documentation
   - Review feedback

### Example Usage

```bash
# Implement with TDD
npm run sparc:tdd "Real-time translation feature"

# Or full pipeline
npm run sparc:pipeline "Add translation with UI, tests, and docs"

# What happens:
# 1. backend-dev creates translation service
# 2. coder builds UI components
# 3. tester writes comprehensive tests
# 4. reviewer validates everything
# All in parallel with coordination
```

## Loop 3: CI/CD Intelligent Recovery

**Skill**: `cicd-intelligent-recovery`

### Purpose
Ensure 100% test success through intelligent failure analysis and automated repair.

### Process

1. **Test Execution**
   ```bash
   npm test
   npm run test:coverage
   ```

   Runs:
   - Unit tests
   - Integration tests
   - Theater detection tests
   - Coverage analysis

2. **Failure Analysis**
   If tests fail:
   - Root cause identification
   - Error pattern analysis
   - Impact assessment
   - Fix strategy formulation

3. **Automated Repair**
   - Intelligent code fixes
   - Test updates if needed
   - Re-execution validation
   - Iterative refinement

4. **Quality Validation**
   - ≥90% coverage requirement
   - All tests passing
   - No theater detected
   - Performance benchmarks met

### Example Usage

```bash
# Run tests with intelligent recovery
npm test

# If failures occur:
# 1. System analyzes root cause
# 2. Auto-generates fixes
# 3. Re-runs tests
# 4. Repeats until 100% success

# Manual trigger for specific analysis
npx claude-flow sparc run debug "Analyze test failures"
```

## SPARC Phases

### 1. Specification

**Goal**: Define what needs to be built

```bash
npx claude-flow sparc run spec-pseudocode "Feature description"
```

**Outputs**:
- Functional requirements
- Non-functional requirements
- Use cases
- Acceptance criteria
- Edge cases

**Example**:
```markdown
## Feature: Sentiment Analysis

### Requirements
- Analyze selected text for sentiment
- Display results in popup
- Support multiple languages
- Cache results for performance

### Use Cases
1. User selects text on page
2. Right-clicks and chooses "Analyze Sentiment"
3. Extension processes text
4. Results shown in notification

### Acceptance Criteria
- Accuracy ≥85%
- Response time <2 seconds
- Works offline with cached models
```

### 2. Pseudocode

**Goal**: Design algorithms before coding

```bash
npx claude-flow sparc run spec-pseudocode "Algorithm design"
```

**Outputs**:
- High-level algorithms
- Data structures
- Control flow
- Error handling

**Example**:
```
FUNCTION analyzeSentiment(text):
  IF cached(text):
    RETURN getFromCache(text)

  tokens = tokenize(text)
  features = extractFeatures(tokens)

  score = model.predict(features)
  sentiment = classifySentiment(score)

  cache(text, sentiment)
  RETURN sentiment

FUNCTION classifySentiment(score):
  IF score > 0.5:
    RETURN "positive"
  ELSE IF score < -0.5:
    RETURN "negative"
  ELSE:
    RETURN "neutral"
```

### 3. Architecture

**Goal**: Design system structure

```bash
npx claude-flow sparc run architect "System design"
```

**Outputs**:
- Component diagrams
- Data flow
- API contracts
- Integration points

**Example**:
```
┌─────────────────┐
│   Content       │
│   Script        │
│  (Extraction)   │
└────────┬────────┘
         │ chrome.runtime.sendMessage
         ▼
┌─────────────────┐
│   Background    │
│   Service       │
│  (Processing)   │
└────────┬────────┘
         │ API Call
         ▼
┌─────────────────┐
│   AI Service    │
│  (Sentiment)    │
└────────┬────────┘
         │ Result
         ▼
┌─────────────────┐
│     Popup       │
│   (Display)     │
└─────────────────┘
```

### 4. Refinement

**Goal**: Implement with TDD

```bash
npm run sparc:tdd "Feature name"
```

**Process**:
1. Write failing test
2. Implement minimum code to pass
3. Refactor for quality
4. Repeat

**Example**:
```javascript
// Test first
test('should analyze positive sentiment', () => {
  const result = analyzeSentiment('I love this!');
  expect(result.sentiment).toBe('positive');
  expect(result.score).toBeGreaterThan(0.5);
});

// Then implement
function analyzeSentiment(text) {
  const features = extractFeatures(text);
  const score = model.predict(features);
  return {
    sentiment: classifySentiment(score),
    score: score
  };
}
```

### 5. Completion

**Goal**: Integration and deployment

```bash
npx claude-flow sparc run integration "Final integration"
```

**Tasks**:
- Integrate all components
- End-to-end testing
- Performance optimization
- Documentation
- Deployment preparation

## Agent Categories

### Core Development (5 agents)
- `coder` - Implementation specialist
- `reviewer` - Code review
- `tester` - Test creation
- `planner` - Task orchestration
- `researcher` - Research and analysis

### Specialized (49+ agents)
- `backend-dev` - Backend/service worker
- `ml-developer` - Machine learning
- `security-manager` - Security audits
- `performance-benchmarker` - Performance
- `api-docs` - API documentation
- And many more...

See [CLAUDE.md](../CLAUDE.md) for the complete list of 54 agents.

## Best Practices

### 1. Always Start with Research
```bash
# Before implementing anything
npx claude-flow sparc run spec-pseudocode "Your idea"
```

### 2. Use Parallel Implementation
```bash
# Let agents work together
npm run sparc:pipeline "Complete feature"
```

### 3. Validate with Recovery Loop
```bash
# Ensure quality
npm test
npm run test:coverage
```

### 4. Follow the Flow
```
Research → Plan → Implement → Test → Deploy
   ↓         ↓         ↓         ↓       ↓
  Loop 1   Loop 1   Loop 2   Loop 3   Loop 3
```

## Performance Metrics

The three-loop system achieves:
- **2.5-4x faster** development
- **<3% failure rate** in production
- **≥90% test coverage** automatically
- **0% theater** - real implementations only

## Common Workflows

### Adding a New Feature

```bash
# 1. Research (Loop 1)
npx claude-flow sparc run spec-pseudocode "New feature description"

# 2. Implement (Loop 2)
npm run sparc:tdd "New feature"

# 3. Validate (Loop 3)
npm test
npm run test:coverage

# 4. Review
# System automatically runs theater detection and validation
```

### Fixing a Bug

```bash
# 1. Analyze
npx claude-flow sparc run debug "Bug description"

# 2. Fix with tests
npm run sparc:tdd "Fix for bug"

# 3. Validate
npm test
```

### Refactoring

```bash
# 1. Plan refactoring
npx claude-flow sparc run refinement-optimization-mode "Refactor component X"

# 2. Implement with validation
npm run sparc:pipeline "Refactor with tests"

# 3. Verify no regressions
npm run test:coverage
```

## Advanced Features

### Batch Processing
```bash
# Process multiple tasks in parallel
npx claude-flow sparc batch spec-pseudocode,architect,code "Feature list file"
```

### Pipeline Mode
```bash
# Run complete pipeline
npm run sparc:pipeline "End-to-end feature development"
```

### Custom Workflows
Create custom workflows by combining loops:
1. Research with extra validation
2. Implementation with specific agents
3. Extended testing and deployment

## Resources

- [ruv-sparc-three-loop-system](https://github.com/DNYoussef/ruv-sparc-three-loop-system)
- [Claude Flow](https://github.com/ruvnet/claude-flow)
- [ARCHITECTURE.md](./ARCHITECTURE.md)
- [DEVELOPMENT.md](./DEVELOPMENT.md)
