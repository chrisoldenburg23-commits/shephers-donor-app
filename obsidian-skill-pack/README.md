# Obsidian Skill Pack for Claude Code

Connect Claude Code directly to your Obsidian vault. Read, write, search, and manage notes without leaving your terminal.

## What's included

| Command | Description |
|---|---|
| `/daily-note` | Open or create today's daily note |
| `/new-note <title>` | Create a new note with frontmatter |
| `/search-vault <query>` | Search vault by name and content |
| `/tasks` | Review all open tasks across the vault |
| `/link-suggestions <note>` | Find wikilink opportunities in a note |
| `/weekly-review` | Generate a weekly review from daily notes |
| `/summarize <note or folder>` | Summarize a note or collection of notes |

## Requirements

- [Claude Code](https://claude.ai/code) installed
- [Node.js](https://nodejs.org) (for `npx`)
- An Obsidian vault on your local machine

No Obsidian plugin required — vault access uses the filesystem directly.

## Install

```bash
git clone <this-repo>
cd obsidian-skill-pack
./install.sh
```

The installer will:
1. Ask for your vault path
2. Ask whether to install globally (`~/.claude/`) or project-locally (`./.claude/`)
3. Copy the slash commands
4. Write the MCP server config pointing to your vault
5. Install the `CLAUDE.md` instructions

Restart Claude Code after installing.

## Manual install

If you prefer to install manually:

### 1. Add the MCP server

Edit `~/.claude/settings.json` (create it if it doesn't exist):

```json
{
  "mcpServers": {
    "vault": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "/absolute/path/to/your/vault"
      ]
    }
  }
}
```

### 2. Copy slash commands

```bash
cp .claude/commands/*.md ~/.claude/commands/
```

### 3. Copy CLAUDE.md

```bash
cp CLAUDE.md ~/.claude/CLAUDE.md
# or append to an existing one:
cat CLAUDE.md >> ~/.claude/CLAUDE.md
```

### 4. Restart Claude Code

## Usage examples

```
/daily-note
/daily-note 2025-01-10

/new-note Meeting Notes — Q1 Planning

/search-vault productivity systems

/tasks
/tasks today

/link-suggestions Systems Thinking

/weekly-review

/summarize Projects/Website Redesign
```

## How it works

The skill pack uses the `@modelcontextprotocol/server-filesystem` MCP server, which gives Claude Code read/write access to any directory you point it at — in this case, your Obsidian vault. Claude understands Obsidian conventions (wikilinks, frontmatter, tags) via the `CLAUDE.md` instructions included in the pack.

## Vault structure assumptions

The commands work best with a standard Obsidian layout:

```
Your Vault/
├── Daily Notes/        or  Journal/
│   └── 2025-01-15.md
├── Projects/
├── Areas/
├── Resources/
├── Templates/
└── Weekly Reviews/     (created by /weekly-review)
```

If your vault uses different folder names, you can edit the command `.md` files in `~/.claude/commands/` to match.
