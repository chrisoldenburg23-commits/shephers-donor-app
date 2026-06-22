# Ready-to-Paste Prompts for Your Obsidian Vault

Once the Claude Desktop app is connected to your vault (see [README.md](README.md)), you don't need slash commands — you just ask. Below are copy-paste prompts that give you the same capabilities, organized by task.

Replace anything in `<brackets>` with your own details.

---

## 📅 Daily note

**Open or create today's daily note:**
> Find today's daily note in my vault (check folders like "Daily Notes" or "Journal", filename format YYYY-MM-DD). If it exists, show it. If not, create it with frontmatter (date, tags: [daily]) and sections for Intentions, Notes, Tasks, and an End-of-day reflection.

**Add something to today's note:**
> Open today's daily note and add this under Tasks: `<your task>`. Don't change anything else.

---

## 📝 New note

> Create a new note in my vault titled `<title>`. Put it in the `<folder>` folder. Add YAML frontmatter with title, created date (today), and tags `<#tag1 #tag2>`. Start it with an H1 heading matching the title.

If you're not sure which folder:
> First list my vault's top-level folders, then ask me where this note should go.

---

## 🔍 Search

> Search my vault for notes about `<topic>`. Check both file names and note contents. Give me the results as a list of note titles, each with a one-line summary, grouped by how relevant they are.

---

## ✅ Tasks

**All open tasks:**
> Scan my vault for all unchecked tasks (lines that start with `- [ ]`). Group them by which note they came from. Also show me any tasks I completed in the last 7 days.

**Just today / overdue:**
> Find my open tasks that are due today or overdue, based on dates mentioned in my daily notes and project files.

---

## 🔗 Link suggestions

> Read my note `<note title>`. Then list all the other note titles in my vault. Tell me where I mention something in this note that matches an existing note title but isn't yet a `[[wikilink]]`. For each, show the sentence and the suggested link. Ask before changing anything.

---

## 🗓️ Weekly review

> Read my daily notes from the last 7 days. Synthesize them into a weekly review note with sections: What I accomplished, Open tasks carried forward, Key notes created this week (as [[wikilinks]]), Wins & observations, and Next week's priorities. Save it to a "Weekly Reviews" folder named by year and week number.

---

## 🧾 Summarize

**One note:**
> Read my note `<note title>` and give me a 2–3 sentence TL;DR, the key points as bullets, and any action items. Suggest a few tags I could add.

**A whole folder or topic:**
> Read all the notes in my `<folder>` folder. Give me an overview paragraph, a list of each note with a one-line summary, the common themes across them, and any gaps where a note seems missing.

---

## 💡 Tips for working with Claude + Obsidian

- **Wikilinks**: tell Claude to "use `[[wikilinks]]`, not Markdown links" if it ever formats references the wrong way.
- **Don't overwrite**: phrases like "append" or "add under section X — don't change anything else" keep Claude from rewriting a whole note.
- **Frontmatter**: ask Claude to "keep the YAML frontmatter intact" when editing existing notes.
- **Confirm first**: for anything destructive, add "show me the change before saving."
