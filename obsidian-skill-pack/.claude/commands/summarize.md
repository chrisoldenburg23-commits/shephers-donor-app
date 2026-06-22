Summarize one or more notes in the Obsidian vault.

Arguments: $ARGUMENTS — note title, path, or folder to summarize

Steps:
1. If no argument given, ask what to summarize (a single note, a folder, or a topic).
2. Read the target note(s).
3. For a **single note**, produce:
   - A 2–3 sentence TL;DR
   - Key points as bullets
   - Any action items or open questions
   - Existing tags + suggested additional tags

4. For a **folder or topic** (multiple notes), produce:
   - An overview paragraph tying the notes together
   - A table or list of individual notes with one-line summaries
   - Common themes across the notes
   - Gaps or missing notes that might be worth creating

5. Format the summary cleanly with headers. Do not write it as a new note unless asked — just display it in the conversation.

6. After the summary, offer: "Would you like me to save this summary as a note, or add it as a frontmatter `summary:` field to the original?"
