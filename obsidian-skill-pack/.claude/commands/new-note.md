Create a new note in the Obsidian vault.

Arguments: $ARGUMENTS

Parse the arguments to determine:
- **Title**: the note title (required — ask if not provided)
- **Folder**: optional folder path (e.g. "Projects/Work" or "Areas/Health")
- **Tags**: optional tags (e.g. "#project #work")

Steps:
1. If no title given in $ARGUMENTS, ask for one.
2. Derive the filename: replace spaces with spaces (keep as-is for Obsidian), ensure `.md` extension.
3. Determine the target folder. If not specified, list the top-level vault folders and ask the user which one fits.
4. Check if the file already exists. If so, ask whether to open it or create with a different name.
5. Create the file with this frontmatter template (fill in real values):

```markdown
---
title: NOTE_TITLE
created: YYYY-MM-DD
tags: [TAGS]
---

# NOTE_TITLE

```

6. Display the created note path and content, then ask if they want to start writing.
