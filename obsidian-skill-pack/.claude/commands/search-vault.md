Search the Obsidian vault for notes matching a query.

Query: $ARGUMENTS

Steps:
1. If no query provided, ask what to search for.
2. Use `search_files` to find files whose **names** contain words from the query.
3. For each result, read its content and check if it's actually relevant to the query.
4. Also scan the vault directory listing for any folder names relevant to the query.
5. Return a structured list of results grouped by relevance:

   **Exact matches** (file name matches query):
   - `[[Note Title]]` — one-line summary of content

   **Related notes** (content mentions query terms):
   - `[[Note Title]]` — one-line summary of why it's relevant

6. After listing results, ask: "Would you like me to open any of these?"

If no results found, suggest related search terms based on what exists in the vault.
