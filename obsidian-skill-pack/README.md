# Obsidian Vault Connection for Claude Desktop

Connect the **Claude Desktop app** to your Obsidian vault so Claude can read, search, write, and organize your notes — just by asking in plain English.

No Obsidian plugin required. The connection uses Claude's MCP (Model Context Protocol) support and the filesystem connector.

---

## What you can do once it's connected

Just talk to Claude normally:

- *"List the notes in my vault."*
- *"Read my note called Project Alpha and summarize it."*
- *"Open today's daily note and add a task: call the dentist."*
- *"Search my vault for anything about productivity systems."*
- *"Find all my open tasks across the vault."*
- *"Create a new note called Meeting Notes with today's date."*
- *"Look at my note Systems Thinking and suggest [[wikilinks]] to other notes."*
- *"Read my last 7 daily notes and write me a weekly review."*

(See [PROMPTS.md](PROMPTS.md) for ready-to-paste prompts covering all of these.)

---

## Requirements

- **Claude Desktop app** (Mac or Windows) — [download here](https://claude.ai/download)
- **Node.js** (LTS version) — [download here](https://nodejs.org). This runs the vault connector.
- An **Obsidian vault** on the same computer.

---

## Setup (about 5 minutes)

### Step 1 — Install Node.js

Download the **LTS** version from [nodejs.org](https://nodejs.org) and run the installer. Click through the defaults.

### Step 2 — Copy your vault's folder path

Your vault is the folder full of `.md` notes.

- **Mac**: right-click the vault folder in Finder → hold the **Option** key → click **"Copy [folder] as Pathname"**
- **Windows**: right-click the folder → **"Copy as path"**

Keep this handy. Examples:
- Mac: `/Users/chris/Documents/MyVault`
- Windows: `C:\Users\chris\Documents\MyVault`

### Step 3 — Open Claude's config file

1. Open the **Claude Desktop** app
2. Open **Settings**
3. Go to the **Developer** tab
4. Click **Edit Config**

This opens a file named `claude_desktop_config.json`.

> If you'd rather open it manually, it lives here:
> - **Mac**: `~/Library/Application Support/Claude/claude_desktop_config.json`
> - **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

### Step 4 — Paste in the vault connection

Replace the file's entire contents with the block below, swapping in **your** vault path from Step 2.

**Mac:**
```json
{
  "mcpServers": {
    "obsidian-vault": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "/Users/chris/Documents/MyVault"
      ]
    }
  }
}
```

**Windows** (note the double backslashes `\\` in the path):
```json
{
  "mcpServers": {
    "obsidian-vault": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "C:\\Users\\chris\\Documents\\MyVault"
      ]
    }
  }
}
```

### Step 5 — Save and fully restart Claude

Save the file, then **completely quit** Claude Desktop (not just close the window — quit the app entirely) and reopen it.

### Step 6 — Confirm it's connected

Look for a small **tools / slider icon** near the message box — it lists the connected vault tools. Then test it:

> *"List the notes in my vault."*

If Claude shows your notes, you're done. 🎉

---

## Troubleshooting

**Claude doesn't show any vault tools after restart**
- Make sure you fully *quit* the app (Cmd+Q on Mac / right-click taskbar → Quit on Windows), not just closed the window.
- Double-check the config file is valid JSON — a missing comma or quote will silently break it. Paste it into [jsonlint.com](https://jsonlint.com) to check.

**"command not found" or connector won't start**
- Node.js probably isn't installed or isn't on your PATH. Reinstall from [nodejs.org](https://nodejs.org) and restart your computer.

**Claude can read notes but won't write them**
- The filesystem connector allows writing by default. If edits fail, confirm the vault path is correct and that the folder isn't read-only / synced-locked by a cloud service mid-edit.

**The path has spaces in it**
- That's fine — keep it inside the quotes exactly as copied, e.g. `"/Users/chris/My Notes/Main Vault"`.

---

## A note on the "skill pack" files

This folder also contains a `.claude/` directory with slash commands (`/daily-note`, `/new-note`, etc.). **Those are for the Claude Code *terminal* tool, not the Claude Desktop app.** You don't need them for the desktop setup above.

If you ever switch to Claude Code, see [CLAUDE-CODE-SETUP.md](CLAUDE-CODE-SETUP.md) for how to use them. Otherwise, [PROMPTS.md](PROMPTS.md) gives you the same capabilities as plain-English prompts in the desktop app.
