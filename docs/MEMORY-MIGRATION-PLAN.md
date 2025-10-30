# Memory System Migration Plan
## From claude-flow memory → memory-mcp-triple-system

**Date**: 2025-10-30
**Status**: In Progress

---

## Executive Summary

**Migration Goal**: Replace the current `claude-flow` memory system with the sophisticated **memory-mcp-triple-system** that provides:

- ✅ **Triple-Layer Memory**: Short-term (24h), Mid-term (7d), Long-term (30d)
- ✅ **Mode-Aware Context**: Auto-detects Execution/Planning/Brainstorming modes
- ✅ **Semantic Vector Search**: ChromaDB with 384-dim embeddings
- ✅ **Self-Referential Memory**: System can remember its own capabilities
- ✅ **Production-Ready**: 100% test coverage, NASA Rule 10 compliant

---

## Current Memory System Analysis

### Current MCP Tools Used

**claude-flow memory tools** (found in 184 files):
1. `mcp__claude-flow__memory_usage` - General memory operations (store, retrieve, query)
2. `mcp__claude-flow__memory_search` - Search/query memory by pattern
3. `mcp__claude-flow__memory_store` - Explicitly store memories
4. `mcp__claude-flow__memory_persist` - Persist memory to disk
5. `mcp__claude-flow__memory_backup` - Backup memory
6. `mcp__claude-flow__memory_namespace` - Namespace operations

**ruv-swarm memory tools**:
1. `mcp__ruv-swarm__memory` - Swarm-specific memory operations

### Files Affected

**By Category**:
- **Slash Commands**: 30+ files in `.claude/commands/sparc/`
- **Skills**: 60+ files in `.claude/skills/`
- **Agent Registry**: 1 file
- **Documentation**: Multiple reference files
- **Command Files**: automation, hooks, monitoring, workflows

---

## New Memory System Architecture

### memory-mcp-triple-system

**Primary MCP Tool**:
- `vector_search(query: str, limit: int = 5)` - Semantic search with mode detection

**Mode Detection** (automatic):
- **Execution Mode**: Factual queries → 5 results, 5K tokens, 500ms, verification enabled
- **Planning Mode**: Decision queries → 10+5 results, 10K tokens, 1000ms, conditional verification
- **Brainstorming Mode**: Creative queries → 15+10 results, 20K tokens, 2000ms, verification off

**Triple-Layer Storage**:
- **Short-term**: Recent context (24h retention)
- **Mid-term**: Project context (7d retention)
- **Long-term**: System docs & knowledge (30d retention)

**Technology Stack**:
- **Vector DB**: ChromaDB (embedded, no Docker)
- **Embeddings**: sentence-transformers/all-MiniLM-L6-v2 (384-dim)
- **Chunking**: Semantic chunking (128-512 tokens)
- **Server**: FastAPI with MCP protocol
- **Index**: HNSW for fast similarity search

---

## Migration Mapping

### API Translation Layer

**Old API → New API**:

```javascript
// OLD: Store memory
mcp__claude-flow__memory_usage({
  action: "store",
  key: "feature_plan",
  value: "Implementation details...",
  namespace: "chrome-ext"
})

// NEW: Store memory (via ingestion)
// Stored automatically through vector indexing
// Or explicit store via Python API:
indexer.index_chunks([{
  'text': "Implementation details...",
  'metadata': {
    'key': 'feature_plan',
    'namespace': 'chrome-ext',
    'layer': 'mid_term',
    'category': 'planning'
  }
}], embeddings)
```

```javascript
// OLD: Search memory
mcp__claude-flow__memory_search({
  pattern: "authentication",
  namespace: "chrome-ext",
  limit: 5
})

// NEW: Search memory (semantic vector search)
vector_search({
  query: "authentication implementation",
  limit: 5
})
// Returns results with automatic mode detection
```

```javascript
// OLD: Query/retrieve memory
mcp__claude-flow__memory_usage({
  action: "retrieve",
  key: "feature_plan",
  namespace: "chrome-ext"
})

// NEW: Query memory by semantic similarity
vector_search({
  query: "feature_plan implementation",
  limit: 5
})
// Mode-aware: Planning mode returns 15 results
```

### Compatibility Layer

We'll create wrapper scripts that translate old API calls to new API:

```bash
# scripts/memory-wrapper.sh
# Translates claude-flow memory calls to memory-mcp-triple-system
```

---

## Migration Steps

### Phase 1: Infrastructure Setup ✅

1. ✅ Install memory-mcp-triple-system dependencies
2. ✅ Configure MCP server in Claude Code
3. ✅ Initialize ChromaDB and create collection
4. ✅ Test MCP server connectivity

### Phase 2: Create Compatibility Layer (Current)

5. 🔄 Create MCP configuration wrapper
6. 🔄 Create API translation scripts
7. 🔄 Build memory ingestion pipeline
8. 🔄 Test compatibility layer

### Phase 3: Code Migration

9. ⏳ Update all slash commands (30+ files)
10. ⏳ Update all skills (60+ files)
11. ⏳ Update agent registry
12. ⏳ Update automation scripts

### Phase 4: Testing & Validation

13. ⏳ Unit test all memory operations
14. ⏳ Integration test full workflows
15. ⏳ Verify mode detection accuracy
16. ⏳ Performance benchmarking

### Phase 5: Documentation

17. ⏳ Update SPARC documentation
18. ⏳ Update command documentation
19. ⏳ Create usage guides
20. ⏳ Update quick reference

### Phase 6: Deployment

21. ⏳ Final end-to-end testing
22. ⏳ Backup existing memory data
23. ⏳ Deploy memory-mcp-triple-system
24. ⏳ Monitor and verify

---

## Implementation Details

### MCP Server Configuration

**Add to `.claude.json`**:

```json
{
  "mcpServers": {
    "memory-triple": {
      "command": "python",
      "args": ["-m", "src.mcp.server"],
      "cwd": "C:/Users/17175/Desktop/memory-mcp-triple-system",
      "description": "Memory MCP Triple System with mode-aware semantic search"
    }
  }
}
```

### Memory Layers Configuration

**config/memory-layers.yaml**:

```yaml
layers:
  short_term:
    retention_hours: 24
    categories: [conversation, temp_context, working_data]

  mid_term:
    retention_days: 7
    categories: [project_context, decisions, active_work]

  long_term:
    retention_days: 30
    categories: [system_docs, best_practices, knowledge_base]
```

### Ingestion Pipeline

**scripts/ingest-sparc-docs.py**:

```python
#!/usr/bin/env python3
"""
Ingest SPARC system documentation into memory-mcp-triple-system
"""
from pathlib import Path
from src.indexing.embedding_pipeline import EmbeddingPipeline
from src.indexing.vector_indexer import VectorIndexer
from src.chunking.semantic_chunker import SemanticChunker

def ingest_documentation():
    embedder = EmbeddingPipeline()
    indexer = VectorIndexer(persist_directory="./chroma_data")
    chunker = SemanticChunker()

    # Ingest SPARC docs
    docs_path = Path(".claude/skills")
    for md_file in docs_path.rglob("*.md"):
        with open(md_file, 'r', encoding='utf-8') as f:
            content = f.read()
            chunks = chunker.chunk_text(content, str(md_file))
            embeddings = embedder.encode([c['text'] for c in chunks])
            indexer.index_chunks(chunks, embeddings.tolist())
```

---

## Backward Compatibility

### Wrapper Script

**scripts/memory-compat.sh**:

```bash
#!/bin/bash
# Backward compatibility wrapper for old memory API

ACTION=$1
KEY=$2
VALUE=$3
NAMESPACE=$4

case $ACTION in
  "store")
    # Convert to vector indexing
    python scripts/memory-store.py --key "$KEY" --value "$VALUE" --namespace "$NAMESPACE"
    ;;
  "retrieve"|"search")
    # Convert to vector search
    python scripts/memory-search.py --query "$KEY $VALUE" --namespace "$NAMESPACE"
    ;;
  *)
    echo "Unknown action: $ACTION"
    exit 1
    ;;
esac
```

---

## Performance Targets

| Metric | Target | Expected |
|--------|--------|----------|
| Vector search latency | <200ms | <150ms |
| Mode detection accuracy | ≥85% | 85%+ |
| Execution mode | <500ms | <200ms |
| Planning mode | <1000ms | <500ms |
| Brainstorming mode | <2000ms | <800ms |
| Memory ingestion | 1000 docs/min | TBD |

---

## Risk Mitigation

### Risks & Mitigations

1. **Data Loss**:
   - **Risk**: Memory data lost during migration
   - **Mitigation**: Full backup before migration, incremental rollout

2. **API Incompatibility**:
   - **Risk**: Old API calls fail with new system
   - **Mitigation**: Compatibility layer, comprehensive testing

3. **Performance Degradation**:
   - **Risk**: New system slower than old
   - **Mitigation**: Benchmarking, optimization, caching

4. **Mode Detection Errors**:
   - **Risk**: Incorrect mode detection
   - **Mitigation**: 85%+ accuracy verified, manual override option

---

## Rollback Plan

If issues arise:

1. **Immediate**: Stop memory-mcp-triple-system MCP server
2. **Revert**: Re-enable claude-flow memory MCP server
3. **Restore**: Restore memory data from backup
4. **Diagnose**: Analyze logs and failure points
5. **Fix**: Address issues before retry

---

## Success Criteria

### Definition of Done

✅ All memory operations functional
✅ Mode detection ≥85% accurate
✅ Performance targets met
✅ Zero data loss
✅ All tests passing
✅ Documentation updated
✅ Backward compatibility maintained

---

## Timeline

- **Phase 1** (Infrastructure): 1 hour ✅
- **Phase 2** (Compatibility): 2 hours (current)
- **Phase 3** (Migration): 3 hours
- **Phase 4** (Testing): 2 hours
- **Phase 5** (Documentation): 1 hour
- **Phase 6** (Deployment): 1 hour

**Total Estimated Time**: 10 hours

---

## Next Steps

1. ✅ Complete infrastructure setup
2. 🔄 Create MCP configuration
3. 🔄 Build compatibility layer
4. 🔄 Ingest SPARC documentation
5. ⏳ Begin code migration

---

**Migration Status**: Phase 2 - Creating Compatibility Layer
**Completion**: 20%
