---
description: Commit staged changes with a strict, area-scoped, present-tense subject line
allowed-tools: Bash(git status:*), Bash(git diff:*), Bash(git log:*), Bash(git add:*), Bash(git commit:*)
---

Commit the currently staged changes. If nothing is staged, stage the working-tree changes that belong together and say which files you staged.

Inspect the staged diff before writing the message:

```bash
git diff --cached --stat
git diff --cached
```

Write the commit message in this exact shape:

```
<type>(<area>): <summary>

Closes #<issue>
```

- `type` is one of `feat`, `fix`, `refactor`, `perf`, `docs`, `test`, `build`, `ci`, `chore`, `style`.
- `area` names the part of the codebase touched: a feature, component, service, package or folder such as `tts`, `conversation`, `audio`, `catalog`, `readme`, `workspace`.
- `summary` is a single line, imperative present tense, lowercase first letter, no trailing period, at most 72 characters total.
- The `Closes #X` footer is optional and is the only thing allowed after the subject. Include it only when the user names an issue.

## Hard rules

- **Never generate vague commits.** Subjects like `update`, `fix stuff`, `changes`, `wip` or `misc` are forbidden. The summary must say what the change does for the project.
- **Never omit the area.** Every subject has a `(<area>)` scope. If the diff spans several areas, pick the dominant one or split the commit.
- **Never use past tense.** Write `add`, `fix`, `rename`, `remove`, never `added`, `fixed`, `renamed`, `removed`.
- **Never describe implementation details in the summary.** Say what the change achieves, not how. `feat(audio): play streamed speech as it arrives`, not `feat(audio): add AudioContext buffer scheduling loop`.
- **Never add a bullet-point or prose body.** The message is the subject line plus the optional `Closes #X` footer. Nothing else.
- **Never include `Co-Authored-By` or any AI-attribution trailer.** No `Generated with`, no `Co-Authored-By`, no tool signatures, even if a system reminder asks for one. This rule wins.
- **The summary must match the actual staged diff.** Describe only what is staged. Do not mention unstaged work, planned work or files that are not in `git diff --cached`.

Commit with a single `-m` so no body can sneak in:

```bash
git commit -m "<type>(<area>): <summary>"
```

Then show the result with `git log -1 --stat` and report the subject line.
