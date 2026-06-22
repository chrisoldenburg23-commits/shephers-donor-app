Generate a weekly review note from the last 7 days of vault activity.

Today's date: !`date +%Y-%m-%d`
One week ago: !`date -d '7 days ago' +%Y-%m-%d 2>/dev/null || date -v-7d +%Y-%m-%d`

Steps:
1. Find all daily notes from the last 7 days (check `Daily Notes/` and `Journal/` folders).
2. Read each daily note found.
3. Find any notes created or significantly updated this week (use `get_file_info` to check modification dates on key project/area files if available).
4. Synthesize a weekly review note with this structure:

```markdown
---
date: YYYY-MM-DD
week: WW
tags: [weekly-review]
---

# Weekly Review — Week WW (Mon DD – Sun DD)

## What I accomplished
- 

## Open tasks carried forward
- [ ] 

## Key notes created this week
- [[Note 1]] — one line description
- [[Note 2]] — one line description

## Wins & observations


## Next week's priorities
1. 
2. 
3. 

## Links & references from this week

```

5. Fill in all sections using actual content from the daily notes.
6. Save the review to `Weekly Reviews/YYYY-WW.md` (create the folder if it doesn't exist).
7. Display the completed review and ask if any sections need adjusting.
