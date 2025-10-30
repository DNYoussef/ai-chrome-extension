#!/usr/bin/env python3
"""
Memory API Migration Script v2
Handles both JSON format and JavaScript object notation
"""

import re
import sys
from pathlib import Path

def migrate_content(content):
    """Migrate all memory API calls in content."""

    # Store action (JavaScript object notation)
    content = re.sub(
        r'mcp__claude-flow__memory_usage\s*\{\s*action:\s*"store",\s*key:\s*"([^"]+)",\s*value:\s*"([^"]+)"(?:,\s*namespace:\s*"([^"]+)")?\s*\}',
        lambda m: f'''mcp__memory_triple__memory_store {{
  text: "{m.group(2)}",
  metadata: {{
    key: "{m.group(1)}",
    namespace: "{m.group(3) if m.group(3) else 'default'}",
    layer: "mid_term"
  }}
}}''',
        content
    )

    # Retrieve action (JavaScript object notation)
    content = re.sub(
        r'mcp__claude-flow__memory_usage\s*\{\s*action:\s*"retrieve",\s*key:\s*"([^"]+)"(?:,\s*namespace:\s*"([^"]+)")?\s*\}',
        lambda m: f'''mcp__memory_triple__vector_search {{
  query: "{m.group(1)}",
  namespace: "{m.group(2) if m.group(2) else 'default'}",
  limit: 5
}}''',
        content
    )

    # Search/retrieve with pattern (JavaScript object notation)
    content = re.sub(
        r'mcp__claude-flow__memory_search\s*\{\s*pattern:\s*"([^"]+)"(?:,\s*namespace:\s*"([^"]+)")?(?:,\s*limit:\s*(\d+))?\s*\}',
        lambda m: f'''mcp__memory_triple__vector_search {{
  query: "{m.group(1)}",
  namespace: "{m.group(2) if m.group(2) else 'default'}",
  limit: {m.group(3) if m.group(3) else '10'}
}}''',
        content
    )

    # List action
    content = re.sub(
        r'mcp__claude-flow__memory_usage\s*\{\s*action:\s*"list"(?:,\s*namespace:\s*"([^"]+)")?\s*\}',
        lambda m: f'''mcp__memory_triple__vector_search {{
  query: "*",
  namespace: "{m.group(1) if m.group(1) else 'default'}",
  limit: 50
}} // List all memories in namespace''',
        content
    )

    # Delete action
    content = re.sub(
        r'mcp__claude-flow__memory_usage\s*\{\s*action:\s*"delete",\s*key:\s*"([^"]+)"(?:,\s*namespace:\s*"([^"]+)")?\s*\}',
        lambda m: f'// TODO: Delete not yet implemented - key: "{m.group(1)}", namespace: "{m.group(2) if m.group(2) else 'default'}"',
        content
    )

    # Persist (remove, auto-persisted)
    content = re.sub(
        r'mcp__claude-flow__memory_persist\s*\{\s*\}',
        '// Memory auto-persisted by ChromaDB',
        content
    )

    # Backup (add note)
    content = re.sub(
        r'mcp__claude-flow__memory_backup\s*\{',
        '// Use: ./scripts/memory-compat.sh backup\nmcp__claude-flow__memory_backup {  // TODO: Not yet migrated',
        content
    )

    return content


def migrate_file(file_path):
    """Migrate a single file."""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()

        original_content = content
        content = migrate_content(content)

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
        print("Usage: python migrate-memory-api-v2.py <file1> [file2] ...")
        sys.exit(1)

    files = sys.argv[1:]
    results = {'migrated': 0, 'no_changes': 0, 'errors': 0}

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
