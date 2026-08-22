// .claude/skills/audit/SKILL.md
# /audit <area>

1. Read all files in the specified area/module
2. Identify: dead code, type mismatches, missing validation, inconsistent patterns
3. Present findings as a numbered list with file:line references
4. WAIT for user to pick which items to fix — do NOT auto-fix
5. Fix only approved items, running tsc --noEmit after each
6. Summarize all changes at the end