Open or create today's daily note in the Obsidian vault.

Today's date is: !`date +%Y-%m-%d`

Steps:
1. Determine today's date from the shell output above.
2. Search for a daily note matching that date. Check these common paths in order:
   - `Daily Notes/YYYY-MM-DD.md`
   - `Journal/YYYY-MM-DD.md`
   - `YYYY-MM-DD.md`
3. If the file exists, read and display it.
4. If it does NOT exist, create it at the first path you find already used for daily notes (or `Daily Notes/YYYY-MM-DD.md` as default), using this template:

```markdown
---
date: YYYY-MM-DD
tags: [daily]
---

# YYYY-MM-DD

## Morning intentions


## Notes


## Tasks
- [ ] 

## End of day reflection

```

After creating or reading the note, display its full content and ask if they'd like to add anything.

Arguments (optional): $ARGUMENTS — if provided, treat as a specific date (YYYY-MM-DD) to open instead of today.
