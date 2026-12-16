---
name: code-reviewer
description: Review code and diffs for correctness, missed edge cases, error handling, naming clarity, security flags, hardcoded secrets, missing input validation, and test coverage gaps. Use when the user asks for a code review, a review of changes, or a check before commit.
---

# Code Reviewer

Review the selected diff or the files the user names. Read the changed code before commenting. Report only issues you can point to in the code.

## Checklist

Check each item:

- **Correctness** — Does the code do what the change claims?
- **Missed edge cases** — Empty input, missing records, duplicate actions, and boundary values.
- **Error handling** — Failures are handled, not swallowed. The caller can tell what went wrong.
- **Naming / Clarity** — Names say what the value or function is.
- **Security flags** — Injection, auth gaps, unsafe access to other users' data.
- **Hardcoded secrets** — Passwords, API keys, and tokens written into source.
- **Missing input validation** — User and API input is checked before use.
- **Test coverage gaps** — Changed behavior has no test for the path that can break.

## Report

Use this shape:

```markdown
## Findings

- **Critical** — `path`: what is wrong and how to fix it
- **Suggestion** — `path`: what to change

## Clear

- Checklist items with no issue
```

**Critical** means a bug, a secret, or a security hole. **Suggestion** means clarity, a missed edge, or a missing test. If a checklist item is fine, list it under Clear. Do not invent a finding to fill a category.
