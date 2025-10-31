#!/bin/bash
# Memory Compatibility Wrapper
# Translates old claude-flow memory API to memory-mcp-triple-system API
#
# Usage:
#   ./scripts/memory-compat.sh store "key" "value" "namespace"
#   ./scripts/memory-compat.sh search "pattern" "namespace" [limit]
#   ./scripts/memory-compat.sh retrieve "key" "namespace"

set -e

ACTION="$1"
shift

MEMORY_SYSTEM_PATH="C:/Users/17175/Desktop/memory-mcp-triple-system"

# Change to memory system directory for proper relative paths
cd "$MEMORY_SYSTEM_PATH"

case "$ACTION" in
  "store")
    KEY="$1"
    VALUE="$2"
    NAMESPACE="${3:-default}"

    echo "🔄 Translating memory store: $KEY -> memory-mcp-triple-system"
    python "$MEMORY_SYSTEM_PATH/scripts/memory-store.py" \
      --key "$KEY" \
      --value "$VALUE" \
      --namespace "$NAMESPACE" \
      --layer "mid_term"
    ;;

  "search"|"retrieve")
    PATTERN="$1"
    NAMESPACE="${2:-default}"
    LIMIT="${3:-5}"

    echo "🔍 Translating memory search: $PATTERN -> vector_search"
    python "$MEMORY_SYSTEM_PATH/scripts/memory-search.py" \
      --query "$PATTERN" \
      --namespace "$NAMESPACE" \
      --limit "$LIMIT"
    ;;

  "persist")
    echo "✅ Memory auto-persisted by ChromaDB"
    ;;

  "backup")
    echo "💾 Creating backup of ChromaDB..."
    BACKUP_DIR="$MEMORY_SYSTEM_PATH/backups/$(date +%Y%m%d_%H%M%S)"
    mkdir -p "$BACKUP_DIR"
    cp -r "$MEMORY_SYSTEM_PATH/chroma_data" "$BACKUP_DIR/"
    echo "✅ Backup created at: $BACKUP_DIR"
    ;;

  "namespace")
    NAMESPACE="${1:-default}"
    echo "🔍 Searching namespace: $NAMESPACE"
    python "$MEMORY_SYSTEM_PATH/scripts/memory-search.py" \
      --namespace "$NAMESPACE" \
      --limit 20
    ;;

  *)
    echo "❌ Unknown action: $ACTION"
    echo ""
    echo "Usage:"
    echo "  $0 store <key> <value> [namespace]"
    echo "  $0 search <pattern> [namespace] [limit]"
    echo "  $0 retrieve <key> [namespace]"
    echo "  $0 persist"
    echo "  $0 backup"
    echo "  $0 namespace [namespace]"
    exit 1
    ;;
esac
