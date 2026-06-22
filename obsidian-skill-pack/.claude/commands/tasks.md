Find and review all open tasks across the Obsidian vault.

Arguments (optional): $ARGUMENTS
- If empty: show all open tasks
- If "today": show tasks due today or overdue
- If a folder name: scope the search to that folder

Steps:
1. List the vault directory to identify all `.md` files.
2. Read files likely to contain tasks (daily notes, project files, areas). Prioritize:
   - Files in `Daily Notes/`, `Journal/`, `Tasks/`, `Projects/`
   - Any file with "task", "todo", or "action" in the name
3. Extract all unchecked task items: lines matching `- [ ]`
4. Group results by source file:

```
## Open Tasks

### [[Daily Notes/2025-01-15]] 
- [ ] Follow up with Sarah about Q1 report
- [ ] Book dentist appointment

### [[Projects/Website Redesign]]
- [ ] Review mockups from design team
```

5. Also list any checked tasks `- [x]` from the last 7 days as "Recently completed."
6. Ask: "Would you like to mark any of these complete, or add new tasks?"

Today's date: !`date +%Y-%m-%d`
