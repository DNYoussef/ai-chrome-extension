#!/usr/bin/env python3
"""
Memory API Migration Script
Migrates from claude-flow memory API to memory-triple API
"""

import re
import sys
from pathlib import Path

def migrate_memory_store(content):
    """Migrate memory_usage store actions to memory_store."""
    # Pattern: mcp__claude-flow__memory_usage({ action: "store", key: "...", value: "...", namespace: "..." })
    pattern = r'mcp__claude-flow__memory_usage\(\s*\{\s*"action"\s*:\s*"store"\s*,\s*"key"\s*:\s*"([^"]+)"\s*,\s*"value"\s*:\s*"([^"]+)"\s*(?:,\s*"namespace"\s*:\s*"([^"]+)")?\s*\}\s*\)'

    def replace_store(match):
        key = match.group(1)
        value = match.group(2)
        namespace = match.group(3) if match.group(3) else "default"

        return f'''mcp__memory_triple__memory_store({{
  "text": "{value}",
  "metadata": {{
    "key": "{key}",
    "namespace": "{namespace}",
    "layer": "mid_term"
  }}
}})'''

    content = re.sub(pattern, replace_store, content)
    return content


def migrate_memory_search(content):
    """Migrate memory_usage retrieve/search actions to vector_search."""
    # Pattern: mcp__claude-flow__memory_usage({ action: "retrieve", key: "...", namespace: "..." })
    pattern1 = r'mcp__claude-flow__memory_usage\(\s*\{\s*"action"\s*:\s*"retrieve"\s*,\s*"key"\s*:\s*"([^"]+)"\s*(?:,\s*"namespace"\s*:\s*"([^"]+)")?\s*\}\s*\)'

    def replace_retrieve(match):
        key = match.group(1)
        namespace = match.group(2) if match.group(2) else "default"

        return f'''mcp__memory_triple__vector_search({{
  "query": "{key}",
  "namespace": "{namespace}",
  "limit": 5
}})'''

    content = re.sub(pattern1, replace_retrieve, content)

    # Pattern: mcp__claude-flow__memory_search({ pattern: "...", namespace: "..." })
    pattern2 = r'mcp__claude-flow__memory_search\(\s*\{\s*"pattern"\s*:\s*"([^"]+)"\s*(?:,\s*"namespace"\s*:\s*"([^"]+)")?\s*(?:,\s*"limit"\s*:\s*(\d+))?\s*\}\s*\)'

    def replace_search(match):
        pattern = match.group(1)
        namespace = match.group(2) if match.group(2) else "default"
        limit = match.group(3) if match.group(3) else "10"

        return f'''mcp__memory_triple__vector_search({{
  "query": "{pattern}",
  "namespace": "{namespace}",
  "limit": {limit}
}})'''

    content = re.sub(pattern2, replace_search, content)
    return content


def migrate_memory_list_delete(content):
    """Migrate memory_usage list/delete actions."""
    # List action
    pattern_list = r'mcp__claude-flow__memory_usage\(\s*\{\s*"action"\s*:\s*"list"\s*(?:,\s*"namespace"\s*:\s*"([^"]+)")?\s*\}\s*\)'

    def replace_list(match):
        namespace = match.group(1) if match.group(1) else "default"
        return f'''mcp__memory_triple__vector_search({{
  "query": "*",
  "namespace": "{namespace}",
  "limit": 50
}}) // Note: List all memories in namespace'''

    content = re.sub(pattern_list, replace_list, content)

    # Delete action - Add comment that this needs manual implementation
    pattern_delete = r'mcp__claude-flow__memory_usage\(\s*\{\s*"action"\s*:\s*"delete"\s*,\s*"key"\s*:\s*"([^"]+)"\s*(?:,\s*"namespace"\s*:\s*"([^"]+)")?\s*\}\s*\)'

    def replace_delete(match):
        key = match.group(1)
        namespace = match.group(2) if match.group(2) else "default"
        return f'// TODO: Delete not yet implemented in memory-triple - key: "{key}", namespace: "{namespace}"'

    content = re.sub(pattern_delete, replace_delete, content)

    return content


def migrate_memory_persist(content):
    """Remove memory_persist calls (auto-persisted in ChromaDB)."""
    pattern = r'mcp__claude-flow__memory_persist\(\s*\{\s*\}\s*\)'
    replacement = '// Memory auto-persisted by ChromaDB (no explicit persist needed)'
    content = re.sub(pattern, replacement, content)
    return content


def migrate_file(file_path):
    """Migrate a single file."""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()

        original_content = content

        # Apply all migrations
        content = migrate_memory_store(content)
        content = migrate_memory_search(content)
        content = migrate_memory_list_delete(content)
        content = migrate_memory_persist(content)

        # Only write if content changed
        if content != original_content:
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(content)
            return True, "migrated"
        else:
            return True, "no_changes"

    except Exception as e:
        return False, str(e)


def main():
    if len(sys.argv) < 2:
        print("Usage: python migrate-memory-api.py <file1> [file2] ...")
        sys.exit(1)

    files = sys.argv[1:]

    results = {
        'migrated': 0,
        'no_changes': 0,
        'errors': 0
    }

    for file_path in files:
        success, status = migrate_file(file_path)

        if success:
            if status == "migrated":
                print(f"[MIGRATED] {file_path}")
                results['migrated'] += 1
            else:
                print(f"[NO CHANGE] {file_path}")
                results['no_changes'] += 1
        else:
            print(f"[ERROR] {file_path}: {status}")
            results['errors'] += 1

    print()
    print("=" * 60)
    print(f"Migration Complete:")
    print(f"  Migrated: {results['migrated']}")
    print(f"  No changes: {results['no_changes']}")
    print(f"  Errors: {results['errors']}")
    print("=" * 60)


if __name__ == "__main__":
    main()
