# AGENTS.md: rules for AI in this project

<!-- HOW TO FILL THIS FILE
Write short, clear rules. AI reads this file before every task.
Replace every "Write here" line. Look at the assignment, Part 6, for examples.
Write rules about HOW to work. Do not write features here: features go in specs. -->

## 1. About the project
<!-- 2 or 3 lines: what is this app, and who uses it? -->
A web app for a welfare desk in Karachi that gives free monthly ration to families in need. Volunteers register families and give ration; a supervisor checks difficult cases. The goal: no double ration, no surprise empty stock, and a clear monthly report.

## 2. Tech and folders
<!-- Which tools? Which folder holds what? -->
- Next.js (App Router) with TypeScript. Tests with Vitest.
- app/: pages and screens only. No business rules here. 
- lib/: business rules only (lib/ration-desk.ts). No React, no localStorage, no database code in it.
- tests/: automated tests, one file per feature (for example tests/01-families.test.ts).
- specs/: one folder per feature with spec.md, plan.md and tasks.md. Templates are in specs/_templates/.
- Data is saved in the browser (localStorage) by the pages, using getData() and createRationDesk(saved).

## 3. Commands
- Install: `npm install`
- Run the app: `npm run dev`, then open http://localhost:3000
- Run tests: `npm test`
- Check the build: `npm run build`

## 4. How we work
<!-- The order AI must follow. Example: read the spec first, one task at a time, stop after each task. -->
- Work only on the task I name. Before writing code, list the files you will touch and the tests you will add, then wait for my OK.
- Before any task, read this file and the feature's spec.md, plan.md and tasks.md. 
- Order for every feature: spec, plan and tasks, tests (red), code (green).
- Do one task at a time. After it, stop and tell me how to check it.
- Do not add features, rules or inputs that are not in the spec. If something is unclear, ask me instead of guessing.
- If the spec must change, change the spec first, then the tests, then the code.
- Reference the rule number (like R18) in tasks, test names and code comments.


## 5. Code rules
<!-- Example: keep business rules in lib/ only. Small functions. Simple names. -->
- Keep business rules in lib/ration-desk.ts only. Pages only show data and call the desk.
- Each desk keeps its own data. No global variables.
- Every action returns a result object (ok, error or data). Never show alerts or screens from lib/.
- Small functions with clear, simple names. Use TypeScript types; avoid any.
- Do not install new libraries without asking me first.
- Show errors to the user in clear, simple words.

## 6. Testing rules
<!-- Example: every rule in the spec has a test. Never delete or skip a test to make it pass. -->
- Every acceptance criterion has its own test, named with its ID, like R8-a: ....
- Write tests before code and run them: new tests must fail first.
- Never delete a test, add .skip or .only, or change an expected answer just to make a test pass.
- If a test looks wrong, check the spec first and tell me. Do not fix it silently.
- Test limits: exactly at, just below and just above.
- A refusal must be tested to change nothing.

## 7. Git rules
<!-- Example: one branch per feature. Never push straight to main. Commit message style. -->
- Never commit or push to main. One branch per feature (feature/01-families) and per change (change/1-...).
- Commit after every task with a short, clear message (for example Task 2: register checks for name and CNIC).
- Commit order per feature: spec, plan and tasks, tests, then code.
- Do not commit node_modules, .env.local or any secrets.
- Merge only through a pull request with a green check.


## 8. Safety and data
<!-- Example: made-up data only. Never show a full CNIC. Ask before installing a package or deleting a file. -->
- Use made-up names, CNICs and phone numbers only. The repository is public.
- Never show a full CNIC on screen. Always show it masked.
- Never put secrets or real passwords in code, specs or GitHub. Use .env.local and Vercel Environment Variables.
- Ask before deleting a file, changing package.json or doing anything risky.
- Never change function names, inputs or outputs in lib/ration-desk.ts without asking.

## 9. A task is done when
<!-- Your checklist. Example: tests pass, build passes, tasks.md ticked. -->
- The code does exactly what the task and its rules say, nothing extra.
- The tests named in "Done when" pass, and no old test turned red
- npm test and npm run build both pass.
- The task is ticked [x] in tasks.md.
- The spec, plan, tasks and code still agree
- The change is committed.

## 10. Function names (do not change)
The lead's tests use these. They are written in `lib/ration-desk.ts`.
- Keep every name, input and output in `lib/ration-desk.ts`. Build the insides only.
- `lib/ration-desk.ts` holds the rules only. No React, no localStorage, no database code in it.
- If a change card adds a new input, add it to `lib/ration-desk.ts` and to this list.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
