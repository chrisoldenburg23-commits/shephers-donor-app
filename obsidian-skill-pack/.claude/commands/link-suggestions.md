Suggest wikilinks to add to a note in the Obsidian vault.

Arguments: $ARGUMENTS — the note title or path to analyze

Steps:
1. If no note specified, ask which note to analyze.
2. Read the target note's full content.
3. List all `.md` files in the vault to get the full note inventory.
4. Scan the target note for:
   - Proper nouns, concepts, and phrases that match existing note titles
   - Terms that appear as titles of other notes (even if not yet linked)
   - Any existing `[[links]]` (to avoid suggesting duplicates)
5. Return suggestions in two groups:

   **Exact title matches** — these can be linked without ambiguity:
   > "You mention **Project Alpha** — there's a note `[[Project Alpha]]`. Replace the plain text with a wikilink."

   **Thematic connections** — related notes worth referencing:
   > "`[[Systems Thinking]]` covers the feedback loop concept you describe in paragraph 2."

6. Show the suggested edit inline (the sentence before and after, with the link added).
7. Ask: "Should I apply any of these links to the note?"

If asked to apply, make the edits using precise string replacement, preserving all other content exactly.
