# Verification record

I kept ReviewFlow in `418Y Review flow` and left the PA4 reference source alone. These checks cover the MERN app. I keep `matt/reviewflow-work` as my personal branch and update `main` with the verified changes.

## December 7, 2026 — final application check

I checked current GitHub `main` at `889b03f`, which includes Tasfiah's PR #4 (`a02698d`). The supplied final-submission PDF stays outside Git. These results replace the earlier eight-story snapshot; the older entries below remain a history of those runs.

- `npm ci --no-audit --no-fund`: installed the lockfile dependencies in a separate clean copy. Node.js was **24.15.0**.
- `npm test`: **50 passed, 0 failed**, about 93 seconds including the first MongoDB download. The form cases include actual create/edit saves, missing fields, dropdown validation, HR-only access, in-use protection, failed-save rollback, and concurrent assignment.
- `npm run test:browser -- --max-failures=1`: **14 passed, 0 failed**, about 30 seconds. Chromium headless shell was build 1234. This includes the three form browser cases alongside the manager, dashboard, assignment, and PDF workflows.
- A separate isolated HTTP check edited a form's name, question text, and dropdown options, reloaded them, then tried missing-name and missing-question edits. Both invalid saves returned 400 and left the entire saved form unchanged.
- `npm run build` passed. The first formatting check flagged Windows CRLF line endings; `npm run format` followed by `npm run format:check` passed, with no normalized Git source-code changes.
- `npm run test:launcher`: **9 passed, 0 failed**, about 119 seconds. It checked prerequisite setup, saved-draft stop/restart, cleanup ownership, explicit fresh-demo backups, junction/in-use database protection, shared instances seeing the same saved draft, and private connection-failure output. The launcher used its own ports and local test data; browser auto-opening was disabled for those checks.
- My first browser attempt used a copy inside `.local`; Express's file-serving rules returned a login-page 404 there. I stopped that run and moved only my isolated copy to a normal folder. The successful full rerun used the same application code. The original checkout's missing files were left untouched, and no shared Atlas records were changed.

US-05 and US-09 now satisfy their M2 criteria in the running app. I verified **10/10 MVP stories (100%)**: US-01 through US-10. The MVP denominator is unchanged; stretch stories US-11/12/13 remain Incomplete and excluded. A passing MVP count does not certify untested NFRs or finish the report/video submission.

### Critical use-case results

These are automated observations on the final code, not claims that the video has been recorded.

| M2 ID | Input/action | Expected and observed result | Status / evidence |
| --- | --- | --- | --- |
| UC-01 | Manager saves text/dropdown draft, reopens, attempts invalid completion, then completes; inject failed save. | Draft persists; missing answer/discussion identified without clearing entries; success locks answers and saves manager/time; failed transaction preserves the old snapshot. | Pass — `workflow.test.js`, `workflow.spec.js` |
| UC-02 | Load own manager list, empty list, failed load/retry, and another manager's link. | Names/statuses and own-review links appear; empty state is clear; retry recovers; unrelated access is denied. | Pass — `dashboard.test.js`, `dashboard.spec.js` |
| UC-03 | HR creates/edits forms with text/dropdown questions; try missing fields, in-use edits, concurrent assignment, and failed question write. | Valid definitions persist and appear in list; invalid or failed saves leave saved definition unchanged; used forms cannot change. | Pass — `forms.test.js`, `forms.spec.js`, focused HTTP check |
| UC-04 | HR assigns and reassigns; try missing choices, self-review, duplicate active review, completed reassignment, and stale editor. | Actual assignment updates manager lists; reassignment keeps draft and revokes old access; invalid actions leave saved data intact. | Pass — `assignments.test.js`, `assignments.spec.js` |
| UC-05 | HR uploads valid/invalid PDF to a completed review, injects failed storage, retries, and opens it as HR/employee/unrelated employee. | Only completed reviews accept one PDF; authorized readers open it; invalid/failed upload adds nothing; unrelated link is denied. | Pass — `employee-pdf.test.js`, `employee-pdf.spec.js` |

### Nonfunctional results and limits

| M2 ID / target | Method and observed result | Status |
| --- | --- | --- |
| NFR-01 — role/record privacy, including direct links | API/browser cases use HR, multiple managers/employees, and unauthenticated requests; forbidden reads, edits, and PDF access are rejected. | Pass in automated checks |
| NFR-02 — ten saved reviews survive refresh, sign-out/restart; failure keeps old answers | API covers ten saved drafts, fresh sessions, transaction rollback, and app/database reconnect; browser covers reopen and failed save. Ten records through every real process-restart condition have not all been compared in this final run. | Partially verified; full M2 scenario Unverified |
| NFR-03 — 50 assignments; at least 19 of 20 list loads under two seconds | Isolated API timing test passes that threshold. End-to-end time until names/statuses render, and actual shared-network timing, have not been measured. | API target passed; full UI timing Unverified |
| NFR-04 — finish UC-01 with keyboard only and visible focus | No complete keyboard-only manual walkthrough on final version. | Unverified |
| NFR-05 — UC-01 through UC-05 in latest Chrome, Firefox, Edge | Chromium headless shell passed 14 cases; three-current-browser matrix not run. | Unverified |
| NFR-06 — five invalid inputs show useful errors without losing entries | Browser cases exercise login, missing assignment choices, duplicate assignment, missing form name/questions/options, and missing completion fields; relevant typed entries remain. | Pass in automated checks |
| NFR-07 — HR/manager/employee expire after 15 minutes inactive | API clock crosses 900,000 ms for every role; requests require sign-in. Browser clock test hides private UI. Real 15-minute waiting trials not run. | Automated checks passed; wall-clock trial Unverified |
| NFR-08 — five completed reviews reject changed answers | API completes five samples and rejects manager/HR/changed-ID writes; answers remain unchanged. | Pass in automated checks |
| NFR-09 — record distinct completing managers and dates; employee sees them | API checks five finals involving three managers and employee-readable metadata; browser verifies final result. | Pass in automated checks |

Final hand-in still needs the report, each person's own contribution account, a roughly 10-minute narrated team video, the matching commit/release link, instructor/TA repository access, and the Brightspace upload. The assignment has the submission requirements and deadline. I haven't uploaded or published submission files.

## December 1, 2026 — employee results and PDFs on main

I merged Lucille's PR #3 into `main` as `f2a44ba`, then synced `matt/reviewflow-work`. I left classmates' branches untouched and kept my existing verification file during conflict resolution. The results below come from my checks of the integrated code.

- `npm test`: **43 passed, 0 failed**. PDF cases cover employee result states, private downloads, HR-only completed-review upload, invalid/oversized files, duplicate attachments, and failed storage leaving the review and attachment unchanged. Existing manager, dashboard, and assignment tests also passed.
- `npm run test:browser`: **11 passed, 0 failed**. I checked empty/no-PDF/with-PDF results, manager-own-result access, HR upload, invalid files, a failed upload followed by retry, and an unrelated employee's denied link. The manager-to-employee walkthrough still passes.
- I hid the PDF section on unfinished reviews. The server also rejects unfinished uploads. New uploads save bytes and metadata together in MongoDB; existing local sample files remain supported.
- `npm run build`, `npm run format:check`, and `git diff --check` passed. The credential scan found no matches in tracked history, staged changes, or shareable source. Tests used isolated local databases and left shared Atlas records alone.

I checked US-03 against M2: employees can read their completed answers, reviewer, and date with or without a PDF; answers stay locked, drafts stay private, and other employees' review/PDF links are denied. US-07 also meets M2: HR uploads only after completion, HR and the employee can open the file, and invalid files or failed storage leave nothing added. That brings the verified count to **8/10 (80%)**. Only US-05/09 form creation and editing remain. Stretch stories are excluded.

The earlier entries below describe checks before this merge. I still need the manual browser/accessibility pass, a real two-laptop PDF check, and the final submission recording; the automated checks do not replace those.

## December 1, 2026 — dashboard and assignments on main

Govinda's dashboard was merged in PR #1 (`049b14a`), and Ahmet's assignment/reassignment workflow was merged in PR #2 (`9f54352`). I kept both implementations and checked them together with the original review workflow.

- `npm test`: **34 passed, 0 failed**. This includes real HR assignment, missing fields, self-review, duplicates, HR-only access, reassignment, draft carryover, old-manager denial, stale versions, and completed-review protection.
- The dashboard checks cover own-only lists, readable names/statuses, an empty manager, read failure/retry, role denial, and another manager's direct link. The NFR-03 check passed: a list of 50 reviews loaded 20 times, with at least 19 requests below two seconds, against an isolated local replica set.
- `npm run test:browser`: **9 passed, 0 failed** after fixing a test timing issue. The assignment test took its starting row count before the asynchronous list loaded; I made it wait for **Current reviews** first. The app's assignment behavior is unchanged.
- `npm run build` passed. I also applied the existing formatter to the new dashboard JSX and browser cases so the shared formatting check stays usable.
- README now shows the completed dashboard and assignment screens and no longer has the two-laptop walkthrough. I updated the task cards, demo outline, and story status to match. The shared setup and read-only connection check remain available.

I verified the M2 acceptance criteria for **US-01, US-02, US-04, US-06, US-08, and US-10: 6/10 MVP stories (60%)**. Form creation/editing and the full employee/PDF stories remain incomplete on `main`. Stretch stories stay separate. Tests used isolated data; I did not reset or reassign the team's shared records.

## Earlier checks — November 22, 2026

For the original foundation check, I reset the demo and verified Jordan's Assigned/version 0 review with four questions and the initial note. The production-server sign-in check returned HTTP 200 and the correct manager/employee. I now provide `start_platform.bat` and `clear_platform_ports.bat` for everyday use. The later launcher checks used separate ports and data folders; I left the existing manually started app on port 5050 and its database alone.

## Shared database launcher

### Connection and two-laptop preparation

I added `npm run check:shared`. It passed against live Atlas: the migration is present, with **8 fictional app accounts and 5 reviews**. The command only reads data. Its local-mode, missing-connection, and wrong-database error checks also passed without exposing credentials.

The current API run passed **23/23**, and the browser run passed **3/3**, including failed saves, completion, access rules, and inactivity sign-out. The production build, formatter, launcher preflight, repeated Start, and all six live Atlas smoke checks passed. The live checks left review answers unchanged.

The final full launcher rerun passed **9/9**, about 123 seconds. The first run passed **8/9**: its local fresh-demo startup stopped during database setup without logging a cause. That case passed **1/1** by itself and passed again in the final full rerun, including intact backups and demo sign-in. I haven't established the cause of that initial process exit. The shared two-app test passed in both full runs.

I restored `.env.example` to a safe template with local defaults and commented Atlas placeholders. The working, ignored `.env` still uses Atlas. A scan found none of the five current database passwords in shareable source, the Git index, or the existing Git commit. The private master credential file retains my broader database roles; teammates remain scoped to `readWrite@reviewflow_team`.

I updated README, DEVELOPMENT, and TEAM_HANDOFF with private `.env` setup, the read-only check, and saving a draft across two laptops. MongoDB connection on the second laptop has been reported; the actual app-to-app save/refresh/stop/restart check still needs confirmation. No shared review was completed or reset for these checks.

I also prepared a source-only transfer ZIP in ignored `.local/transfer/ReviewFlow-second-laptop-test.zip` so the second laptop can use the same source without copying local state. It includes the startup buttons, lockfile, safe template, updated docs, and connection check. It excludes `.env`, credentials, local data, dependencies, Git metadata, supplied PDFs, and the private report draft.

I added shared mode to Start Platform, a separate one-time `npm run setup:shared -- --seed-demo` command, and protection against exposing connection passwords in startup errors. Shared startup doesn't launch local MongoDB, seed accounts, or apply migrations. Clear Ports leaves the shared database online. The local fresh-demo button refuses shared mode, and the local reset refuses the dedicated `reviewflow_team` database.

- `npm test`: **23 passed, 0 failed**, including three new configuration/password-redaction checks.
- `npm run test:launcher`: **9 passed, 0 failed**, about 148 seconds. Two separate app launchers connected to one isolated replica set; a draft saved through one appeared through the other. Stopping one app left the other app, its database, and an unrelated listener online.
- Shared setup was rerun after a saved draft without changing that draft. Uninitialized shared startup refused to seed automatically. Failed shared connections never fell back to local MongoDB; state and error output omitted the test URI and password.
- The suite also covered the original local startup, missing-file backup flow, persistence, process ownership, and junction checks. I fixed a timing issue where a fast supervisor exit could hide its database error in the visible launcher.
- `npm run format:check` and `git diff --check` passed. The tests use separate ports and data folders; they leave shared reviews alone.
- Those automated shared-database tests use temporary local replica sets. I also completed the live Atlas checks below; teammate credentials and IP approvals remain separate checks.
- PDF storage remains a separate team task. Sharing MongoDB alone does not share local PDF files.

### Live Atlas setup

I connected to Cluster0 in the separate ReviewFlow project, applied the migration to `reviewflow_team`, and seeded its empty database with **8 fictional app accounts and 5 reviews**. I saved the working connection in ignored `.env`, kept a private backup of the previous settings, and restarted this checkout using Atlas. The old local database stayed on disk. I did not change the existing `418Y` cluster.

Six live smoke checks passed: production login/health, manager sign-in and actual saved questions/answers, matching the served review against Atlas, reopening after sign-out, direct-link draft privacy, and an employee reading a completed result without a PDF. These checks did not change review answers. The private receipt is `.local/atlas/live-app-smoke.json`.

All five database logins now authenticate. Tasfiah, Ahmet, Govinda, and Lucille each have only `readWrite` on `reviewflow_team`. I am keeping my existing `readWriteAnyDatabase`, `dbAdmin@reviewflow_team`, and `readWrite@reviewflow_team` roles. The verified private credentials file is in Downloads and stays out of Git. Each teammate still needs their laptop's public IP approved, and I haven't verified the shared app from a second physical laptop yet.

## Database startup on another laptop

I added a missing/empty `WiredTiger.wt` check and a separate `start_fresh_demo.bat` button. Normal Start never replaces a database automatically. The fresh-demo button requires an explicit choice, keeps the existing folder as a uniquely named backup, and leaves any earlier recovery copy alone. I kept the README to three recovery steps and put technical details in DEVELOPMENT.md.

- Final Windows launcher run: **7 passed, 0 failed**, about 103 seconds. This includes the original saved-draft restart test and new checks for incomplete metadata, explicit confirmation, intact backup contents, untouched recovery copies, fresh demo sign-in, unrelated processes, normal and broken junctions, and a database already used on another port.
- Production frontend builds ran successfully through the launcher tests. `npm run format:check` passed.
- The tests used isolated folders and ports. My usual demo stayed on its original running instance; no normal database reset or recovery was attempted.
- The restricted sandbox blocked esbuild and Windows process inspection, so I ran the final suite with normal Windows access. One intermediate rerun exited without a diagnostic; the final detailed TAP run completed all seven checks.
- I haven't inspected or repaired the other laptop. These changes provide a safe new demo, not recovery of missing database contents. Browser auto-opening remains a manual check; automated starts use `-NoBrowser`.

## Readability and desktop launcher update

I rewrote the README and handoff in my voice, expanded the CSS/React/shared server files, added labeled CSS sections, and moved the dropdown icon to `client/src/assets/select-chevron.svg`. Prettier and `.editorconfig` keep the source readable for the team.

- `npm run format:check`: all matched source files passed.
- `npm test`: 20 passed, 0 failed after formatting and launcher changes.
- `npm run test:browser`: 3 passed, 0 failed after the readability update, including the full review walkthrough and inactivity sign-out.
- `npm run test:launcher`: 3 passed, 0 failed. I checked prerequisites, first startup, repeated Start, cleanup preview, graceful stop, saved-draft persistence after restart, repeated cleanup, and leaving an unrelated listener running. These tests launch real hidden services on their own ports.
- `.\start_platform.bat -PreflightOnly -NoWait`: the batch entry point passed its prerequisite check.
- The launcher rebuilt the production frontend successfully. I test its automatic startup with `-NoBrowser`; opening the default browser by double-click is still a manual desktop check.
- The shared repo contains no supplied PDFs or report starter. I verified those files are neither tracked nor staged. Git ignore rules cover PDFs and the private local working folder.

## Automated evidence

- `npm ci --no-audit --no-fund`: clean lockfile setup.
- `npm run migrate`, `npm run seed`: additive migration and fictional seed against persistent local MongoDB.
- `npm run build`: React production bundle via Vite.
- `npm test`: **20 passed, 0 failed**, final run ~50 seconds, against actual isolated MongoDB replica sets.
- `npm run test:browser`: **3 passed, 0 failed**, final run ~20 seconds. Chromium walkthrough via Playwright; manager-to-employee flow, incorrect login/HR role denial, and browser inactivity timer.
- `Invoke-RestMethod http://127.0.0.1:5050/api/health`: API running; `Invoke-WebRequest http://127.0.0.1:5050/login -UseBasicParsing`: HTTP 200 from built React app.
- `npm run reset`: correctly refuses without destructive flag. `npm run reset -- --yes-delete-local-data`: explicit local reset/reseed; demo left at initial state.
- `node scripts/verify-local-persistence.mjs capture` / `check`: compare saved draft across actual app and persistent MongoDB stop/start. Capture modifies only Jordan's fictional draft; reset afterward.
- `py -3.8-32 scripts/check_submission.py`: report accounting and evidence-file check, separate from behavior verification.

## Covered behavior

| Requirement | Evidence |
| --- | --- |
| Email/password, invalid credentials, all three roles | API tests + browser role/login tests |
| Seeded questions and existing answer | API + browser editor checks |
| Text/dropdown draft with missing required goal | API + browser draft check |
| Sign-out/new sign-in, app/database reconnect | API persistence test + browser reopen |
| Disk persistence with local MongoDB restarted | Explicit capture/check smoke command |
| Missing question and discussion errors | API field assertions + browser correction retention |
| Invalid dropdown/unknown question/malformed values | API negative tests; saved snapshot unchanged |
| Failure after first answer write | Real MongoDB transaction throws after write; old answers/status/version intact |
| Failure after final completion metadata write | Throw before commit; all answers/metadata roll back; employee still denied |
| Failed HTTP save display | Browser intercepted 503; typed entries remain, no success message |
| Atomic completion and employee visibility without PDF | API metadata assertions + independent employee browser profile |
| Locked completed answers | Five additional completed samples; manager/HR direct saves rejected; main final tested against manager/HR/employee/unrelated manager |
| Completing manager/date | Main final plus five samples involving three distinct managers |
| Direct-link and spoofed identity access | API wrong manager/employee/role attempts; browser draft denial; request body actor ignored |
| One active review/employee, one answer/question, one PDF/review | Actual unique-index rejection tests |
| No self-review/inconsistent completion metadata | Database validator rejection tests |
| Stale tabs/concurrent saves | Two simultaneous requests; one success, one 409; consistent version |
| 15-minute server timeout | Injected clock crosses deadline for HR/manager/employee; writes denied; active request renews timeout |
| Browser hides private UI after inactivity | Playwright clock advances 15 minutes; login screen replaces private screen |
| CSRF/private response caching | Missing/forged token rejected; no-store response asserted |
| Seed/migration preserve existing work | Saved snapshot/count/password checks before/after re-run |

## Manual verification still needed

- Latest Chrome, Firefox and Edge compatibility; automated run used existing Chromium headless shell, not all latest browsers.
- Complete keyboard-only workflow, visible focus/error-link order, screen reader behavior, and small-screen usability inspection.
- Real elapsed 15-minute idle session per role. Automated clock tests prove code paths, not a wall-clock waiting trial.
- Dashboard timing over the actual shared network and a manual keyboard/screen-reader pass. The isolated NFR-03 API timing check now passes.
- Final form creation/editing API and browser checks now pass. I still need the manual browser/accessibility checks and PDF viewing across two physical laptops.
- Final integrated story accounting, contributions, report export, 3–5 minute recording and Brightspace upload.

**Current verified story count: 10/10 (100%) — US-01 through US-10.** Actual form creation/editing now passes alongside the other workflows. Stretch stories remain excluded, and the final NFR/manual limits are listed above.
