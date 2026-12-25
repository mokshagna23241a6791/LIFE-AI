# Continue LIFE AI — current source code is already included

## First prompt after receiving v0.2

> Read AGENTS.md, PROGRESS.md, HANDOVER.md, TASKS.md, REQUIREMENTS.md and ARCHITECTURE.md. Inspect the current files, Git status (if available), and the actual implemented v0.2 code. Do not rebuild from scratch. Run npm ci --ignore-scripts, npm run build and npm test. Run the browser smoke suite and inspect mobile/desktop screenshots; verify keyboard navigation and fix defects. Maintain existing premium visual direction. Finish F01 only after all relevant acceptance criteria are verified. Update PROGRESS.md, TASKS.md, HANDOVER.md, TESTING.md and decisions/bugs. Keep model calls disabled and do not spend money, upload data, deploy publicly or commit credentials. Do not invent a commercial vertical. Checkpoint each completed milestone.

## Resume after token/context/usage interruption

> Resume LIFE AI at the last verified checkpoint. Read AGENTS.md, PROGRESS.md, TASKS.md and HANDOVER.md. Inspect Git status, recent commits, staged/unstaged diffs, actual files and tests; preserve user changes. Re-run targeted checks. Continue the first unfinished authorized task without recreating completed code. Record all changed files, test results, blockers and exact next command. Save a checkpoint after each small verified increment. Do not bypass usage limits or claim unverified completion.

## Optional private Git setup

After reviewing the extracted repository and excluding secrets/private data:

```sh
git init
git add .
git commit -m "feat: LIFE AI local workspace v0.2"
```

No remote or GitHub project has been created. Do not initialise an existing Git repository blindly. Follow GitHub's private-repository instructions if you choose to create a remote.
