#!/usr/bin/env bash
set -e

# Obsidian Skill Pack installer for Claude Code
# Installs to ~/.claude/ (global) or ./.claude/ (project-local)

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "Obsidian Skill Pack — Installer"
echo "================================"
echo ""

# Ask for vault path
read -rp "Enter the full path to your Obsidian vault: " VAULT_PATH

# Expand ~ if used
VAULT_PATH="${VAULT_PATH/#\~/$HOME}"

if [ ! -d "$VAULT_PATH" ]; then
  echo "Warning: '$VAULT_PATH' does not exist or is not a directory."
  read -rp "Continue anyway? (y/N): " CONFIRM
  [[ "$CONFIRM" =~ ^[Yy]$ ]] || exit 1
fi

# Ask install scope
echo ""
echo "Install scope:"
echo "  1) Global (~/.claude/) — available in all Claude Code sessions"
echo "  2) Project (./.claude/) — only in the current directory"
read -rp "Choose [1/2]: " SCOPE

if [ "$SCOPE" = "2" ]; then
  TARGET_DIR="./.claude"
else
  TARGET_DIR="$HOME/.claude"
fi

mkdir -p "$TARGET_DIR/commands"

# Install commands
echo ""
echo "Installing commands to $TARGET_DIR/commands/ ..."
cp "$SCRIPT_DIR/.claude/commands/"*.md "$TARGET_DIR/commands/"
echo "  Installed: $(ls "$SCRIPT_DIR/.claude/commands/"*.md | wc -l | tr -d ' ') commands"

# Install or merge settings.json
SETTINGS_FILE="$TARGET_DIR/settings.json"
VAULT_PATH_ESCAPED="${VAULT_PATH//\//\\/}"

if [ -f "$SETTINGS_FILE" ]; then
  echo ""
  echo "Found existing $SETTINGS_FILE"
  echo "Manually add the vault MCP server below to your mcpServers section:"
  echo ""
  cat << EOF
  "vault": {
    "command": "npx",
    "args": [
      "-y",
      "@modelcontextprotocol/server-filesystem",
      "$VAULT_PATH"
    ]
  }
EOF
else
  # Create fresh settings.json
  sed "s|REPLACE_WITH_YOUR_VAULT_PATH|$VAULT_PATH|g" \
    "$SCRIPT_DIR/.claude/settings.json" > "$SETTINGS_FILE"
  echo "  Created $SETTINGS_FILE"
fi

# Install CLAUDE.md
if [ "$SCOPE" = "2" ]; then
  CLAUDE_MD="./CLAUDE.md"
else
  CLAUDE_MD="$HOME/.claude/CLAUDE.md"
fi

if [ -f "$CLAUDE_MD" ]; then
  echo ""
  echo "Found existing $CLAUDE_MD — appending Obsidian instructions..."
  echo "" >> "$CLAUDE_MD"
  echo "---" >> "$CLAUDE_MD"
  cat "$SCRIPT_DIR/CLAUDE.md" >> "$CLAUDE_MD"
else
  cp "$SCRIPT_DIR/CLAUDE.md" "$CLAUDE_MD"
  echo "  Created $CLAUDE_MD"
fi

echo ""
echo "Done! Obsidian Skill Pack installed."
echo ""
echo "Available slash commands:"
echo "  /daily-note       — open or create today's daily note"
echo "  /new-note         — create a new note"
echo "  /search-vault     — search notes by query"
echo "  /tasks            — review all open tasks"
echo "  /link-suggestions — suggest wikilinks for a note"
echo "  /weekly-review    — generate a weekly review"
echo "  /summarize        — summarize a note or folder"
echo ""
echo "Restart Claude Code to pick up the new MCP server."
