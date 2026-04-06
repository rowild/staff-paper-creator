# Project Commands

Custom commands recognized in this project. When the user invokes one of these, follow the steps exactly and **think through each step** — do not skip or automate blindly.

---

## `/finPatch` — Finish a patch release

When the user invokes this command (or says "finish patch"), perform ALL steps below in order. **If any step fails or something looks wrong, stop and ask the user before proceeding.**

### Step 1 — Increment patch version

1. Read `package.json` and find the current `version` field.
2. Increment the **patch** segment by 1 (e.g. `0.2.3` → `0.2.4`).
3. If there is no `package.json` or the version field is missing, stop and tell the user.
4. Write the updated version back to `package.json`.
5. Verify the change by reading the file again.

### Step 2 — Update CHANGELOG.md

1. Read `CHANGELOG.md`.
2. Find the `[Unreleased]` section. It looks like:
   ```
   ## [Unreleased]

   (optional content under unreleased)
   ```
3. Replace the existing version header that follows `[Unreleased]` with a new one using the **new version** and **today's date** (format: `YYYY-MM-DD`).
4. Insert a fresh empty `[Unreleased]` section at the top.
5. The result should look like:
   ```
   ## [Unreleased]

   ## [<new-version>] - <YYYY-MM-DD>

   (content that was under [Unreleased] before)
   ```
6. If `CHANGELOG.md` does not exist or has no `[Unreleased]` section, stop and tell the user.

### Step 3 — Review and update other documentation

1. Read `README.md` — check if any version numbers, feature lists, or references need updating. If yes, update them.
2. Read `FEATURES.md` — check if any completed features from recent work should be marked. If yes, update them.
3. Check `.claude/plans/` for any plan files that reference completed work. Mark checkpoints as done if appropriate.
4. If nothing needs updating in these files, skip silently. **Do not force changes.**

### Step 4 — Commit

1. Run `git status` to review all changes.
2. Run `git diff HEAD` to review the actual diff.
3. Run `git log -n 3 --format="%B"` to check recent commit message style.
4. Run `git add -A`.
5. **Propose a commit message** to the user in this format: `release: cut v<new-version>`
6. Wait for user confirmation, then commit with `git commit -m "release: cut v<new-version>"`.
7. If the user does not confirm, do not commit — stop and ask what to do.

### Step 5 — Post-commit verification

1. Run `git status` to confirm the working tree is clean.
2. Report the result to the user: new version number, changelog entry, and commit hash.

### Important rules

- **Never skip Step 3** even if you think nothing changed — always read the files and verify.
- **Always propose a draft commit message** to the user. Never commit without their OK.
- If `pnpm test` or `pnpm build` has not been run recently in this session, suggest running them before committing.
- If any file is missing or in an unexpected state, stop and explain the problem to the user.

---

## `/merge` — Merge current branch into main

When the user invokes this command (or says "merge"), perform ALL steps below in order. **If any step fails or something looks wrong, stop and ask the user before proceeding.**

### Step 1 — Verify working tree is clean

1. Run `git status`.
2. Run `git diff HEAD` to check for unstaged changes.
3. If there are uncommitted changes, stop and tell the user: "There are uncommitted changes. Please commit or stash them first."
4. Only proceed if the working tree is clean.

### Step 2 — Identify branches

1. Run `git branch --show-current` to get the current branch name.
2. Record this as the **source branch**.
3. The **target branch** is `main`.
4. If the current branch is already `main`, stop and tell the user: "Already on main. Nothing to merge."

### Step 3 — Check branch relationship

1. Run `git log main..HEAD --oneline` to see commits on the source branch that are not on main.
2. If there are no commits (output is empty), stop and tell the user: "No new commits to merge into main."
3. Show the commit list to the user for visibility.

### Step 4 — Fetch latest

1. Run `git fetch origin main` to ensure main is up to date.
2. Run `git fetch origin <source-branch>` to ensure the source branch is up to date.

### Step 5 — Merge

1. Run `git checkout main`.
2. Run `git merge <source-branch>` (not rebase — use merge to preserve history).
3. If the merge succeeds without conflicts, proceed to Step 6.
4. If there are merge conflicts, **stop immediately** and show the user the list of conflicted files. Ask how to resolve them.

### Step 6 — Post-merge verification

1. Run `git status` to confirm the working tree is clean.
2. Run `git log --oneline -5` to show the recent history on main.
3. Report the result to the user: merge summary, any merge commit hash, and confirmation that main is clean.

### Step 7 — Optional: push

1. Ask the user: "Push main to origin now?"
2. If yes, run `git push origin main`.
3. Ask the user: "Delete the source branch (`<source-branch>`) now?"
4. If yes, run `git push origin --delete <source-branch>` and `git branch -d <source-branch>` locally.

### Important rules

- **Never force a merge** — if there are conflicts, stop and let the user decide.
- **Never push without asking** — always confirm before pushing to remote.
- **Never delete a branch without asking** — always confirm before deleting.
- If `git fetch` fails, stop and explain the network/auth problem to the user.
