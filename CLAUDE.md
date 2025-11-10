# mattfisher.io Development Guidelines

Auto-generated from all feature plans. Last updated: 2025-11-09

## Active Technologies
- Vue 3 (Composition API) + VitePress + Lucide Vue icons (v0.552.0), better-sqlite3 (017-sections-and-view-modes)

## Project Structure
```
src/
tests/
```

## Commands
# Add commands for Vue 3 (Composition API) + VitePress

## Code Style
Vue 3 (Composition API) + VitePress: Follow standard conventions

## Recent Changes
- 017-sections-and-view-modes: Added Vue 3 (Composition API) + VitePress + Lucide Vue icons (v0.552.0), better-sqlite3

<!-- MANUAL ADDITIONS START -->

## Working Process

**Git commits as working memory:**
- Commit frequently with descriptive messages
- Use commits to track progress, not verbose confirmations
- When reviewing work, use `git log --oneline` or `git diff`

**Communication style:**
- Minimize verbose confirmations and summaries
- Skip "here's what I changed" explanations - the git diff shows that
- Only output text when:
  - Asking questions or clarifying requirements
  - Reporting errors or blockers
  - Announcing task completion
  - Making decisions that need input

**What to avoid:**
- ✅ Long bullet lists of changes made
- ✅ "Here's the result" code blocks for routine changes
- ✅ Success summaries after commits
- File-based artifacts for routine work

**Example efficient flow:**
```
User: "Fix the login button styling"
Assistant: [reads file, makes change, commits]
Assistant: "Done - committed as 'fix: update login button padding'"
```

<!-- MANUAL ADDITIONS END -->
