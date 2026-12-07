# ReviewFlow

I put together ReviewFlow with Team 02 for ICSI 418Y. HR creates forms and assigns reviews, managers save feedback and complete reviews, and employees read their finished results. Signed PDFs can be added after completion.

Our team is Matt Lawrence, Tasfiah Joya, Ahmet Salik, Govinda Dhakal, and Lucille Idokogi. Everyone's feature is now merged into `main`, including Tasfiah's form creation and editing. I keep the feature files and tests in [our task cards](docs/TEAM_HANDOFF.md).

**I've verified all 10 of our 10 MVP stories (100%) against M2 as of December 7, 2026.** That covers the running app, not every final hand-in task or manual quality check.

| Role | Complete stories |
| --- | --- |
| Manager | US-01 save drafts; US-02 complete reviews; US-04 assigned-review dashboard |
| Employee | US-03 read completed feedback and attached PDFs |
| HR | US-05 create forms; US-06 assign reviews; US-07 add signed PDFs; US-09 edit unused forms; US-10 reassign reviews |
| All roles | US-08 sign in and use authorized pages |

**Stretch goals:** US-11 archiving, US-12 reminders, and US-13 automatic scheduling are not implemented and aren't included in the ten-story count. I kept the IDs and MVP scope from M2. [Verification notes](docs/VERIFICATION.md) separate passing checks from unverified requirements.

## Start the app with one button

You'll need **Windows, Node.js 22 or newer (with npm), and internet for the first setup**. I checked this copy with Node.js 24.15.0. Python is optional; it only runs the story-accounting helper, not the app.

For our team database, follow the shared setup below before your first Start. Without those settings, Start creates a separate local demo.

If an older copy is already running, close that session once before switching to the buttons.

1. Open this project folder and double-click **`start_platform.bat`**.
2. Let setup finish. First run installs packages and, for a local demo, downloads MongoDB.
3. Your browser opens **http://127.0.0.1:5050** when the app is ready. Sign in with one of the accounts below.

Start builds the app and connects to the database. Everything runs in the background. You can close the startup window once the browser opens. Saved answers stay between launches.

The app uses React and Vite for the pages, Node.js and Express for the API, and MongoDB through Mongoose for storage. Start installs the locked dependencies with `npm ci`, builds React, and serves the pages and API together on port 5050. In local mode it also starts MongoDB on port 28018, applies migrations, and seeds an empty database. In shared mode it connects to the already-configured Atlas database. You don't need separate frontend, backend, or database terminals.

When you're done, double-click **`clear_platform_ports.bat`**. It stops this project's app without deleting reviews. A local database stops too; a shared database stays online for the team.

If you change React or CSS, use **Clear Ports**, then **Start** to rebuild and see your changes. I put the optional setup for live updates in [DEVELOPMENT.md](docs/DEVELOPMENT.md#manual-development-setup).

## Shared database setup

Use a current copy of the project. Keep `.local` and `node_modules` out of transfers.

**For our shared Atlas database:**

1. Ask me to approve your **public IP** in Atlas. The `10.x.x.x` or `192.168.x.x` address from `ipconfig` is your private address.
2. Create `.env` beside `package.json` and paste the private three-line block I send you. Use your own database login.
3. Double-click **`start_platform.bat`**. If an older copy is running, use **Clear Ports** first.

`.env` holds your working connection and stays out of Git. `.env.example` is just a template; leave real passwords out of it. Use the demo accounts below to sign into the app, not your Atlas database username.

These are the app settings. Put changes in `.env` beside `package.json`, then use Clear Ports and Start again.

| Variable | Local demo | Shared database |
| --- | --- | --- |
| `REVIEWFLOW_DATABASE_MODE` | `local` (default) | `shared` |
| `MONGO_URI` | `mongodb://127.0.0.1:28018/reviewflow?replicaSet=reviewflow` | Your private Atlas URI naming `/reviewflow_team` |
| `PORT` | `5050` (default) | `5050` on your laptop |
| `SESSION_SECRET` | Optional; Start keeps a generated secret in ignored `.local/session-secret` | Optional private random value for your app instance |

Shared `.env` template — replace the placeholders privately:

```dotenv
REVIEWFLOW_DATABASE_MODE=shared
MONGO_URI=mongodb+srv://<db_username>:<db_password>@<cluster_host>/reviewflow_team?retryWrites=true&w=majority&authSource=admin&appName=ReviewFlow-Team02
PORT=5050
```

I already ran the one-time shared setup. For a new empty team database, I use `npm run setup:shared -- --seed-demo` with an account allowed to create indexes and validators. Normal shared Start doesn't seed or migrate. [DEVELOPMENT.md](docs/DEVELOPMENT.md#shared-atlas-database) has those details and the optional manual component commands.

If the connection needs checking, run `npm run check:shared` in PowerShell after Start has installed the packages. It checks the database without changing reviews.

**For a separate local demo:** just double-click **`start_platform.bat`**. It creates its own fictional accounts. These local answers won't appear on other laptops.

If a local database won't start and you only need the fictional demo:

1. Double-click **`start_fresh_demo.bat`**.
2. Type **`FRESH`** when asked. Your old database goes into a backup folder, and a new demo starts.
3. Sign in with one of the accounts below. Use normal **Start** next time.

This doesn't recover old answers. If you need them, keep your original database and recovery copy; see [recovery details](docs/DEVELOPMENT.md#when-the-local-database-wont-start). Normal Start keeps saved work.

## Accounts you can use

Every demo account uses **`ReviewFlow!2026`** as its password. I used fictional people and feedback for all the sample data.

| Email | Role | What I set up for you |
| --- | --- | --- |
| `matt.manager@example.test` | Manager | My demo manager account: Jordan's unfinished review, plus my own completed result. |
| `riley.manager@example.test` | Manager | Jamie's unfinished review. Use this to test another manager's access. |
| `empty.manager@example.test` | Manager | No assignments, so you can check the dashboard's empty state. |
| `hr@example.test` | HR | Create/edit forms, assign/reassign reviews, and upload PDFs to completed reviews. |
| `jordan.employee@example.test` | Employee | No result until I finish Jordan's review using the manager account. |
| `casey.employee@example.test` | Employee | A completed review without a PDF. |
| `taylor.employee@example.test` | Employee | A completed review with a fictional sample PDF you can open. |
| `jamie.employee@example.test` | Employee | An unfinished review assigned to Riley. |

## Try my review workflow

Here's the walkthrough I want you to try before changing your part:

1. Sign in with **`matt.manager@example.test`**. On Home, click **Open review**. You'll see Jordan's questions and a saved sample note. Copy the page address for the access check later.
2. Fill in **What went well this review period?** Pick **Meets expectations** for collaboration. Leave **What is the next development goal?** blank, then click **Save draft**. You should see a save confirmation.
3. **Sign out**, sign back in, and click **Open review** again. Your text and dropdown answer should still be there.
4. Click **Complete review** with the goal blank and the discussion box unchecked. The page should point out both issues and keep your other answers.
5. Add a goal and check **I confirm I discussed this review with the employee.** Click **Complete review**. You should see the finished answers, reviewer, completion time, and discussion confirmation. The answers are now locked.
6. Sign in as **Jordan**, open **My results**, and click **Read result**. The feedback should be available immediately, even without a PDF.

For the privacy check, I want you to use another browser or a private window. Before completion, Jordan should see **No completed review yet**, and the copied review link should show access denied. Riley or Casey should also get access denied when opening Jordan's result.

Review IDs change after a reset. Use **Home > Open review** to find the right one.

## Try creating and editing a form

1. Sign in as **HR**, open **Review forms**, then click **Create Form**.
2. Enter a form name and use **Add question** for text or dropdown questions. Put dropdown options on separate lines, then click **Save form**. The new form should appear in the list.
3. Click **Edit Form** beside **Unused practice form**, change its name or questions, and save. Refresh to check the saved version.
4. Try saving with a blank name or no questions. You should get an error without losing your entries or changing the last saved form. **Team growth review** is already in use, so its edit button is disabled and the server rejects direct edits too.

## Try the dashboard and assignments

1. Sign in as a manager and click **Assigned reviews**. You should see only that manager's reviews, with employee names, statuses, and working review links. The empty-manager account shows **No assigned reviews**.
2. Sign in as HR and click **Assignments**. Pick an employee, manager, and form, then click **Assign review**. In a fresh local demo, Casey is available for a new review. The chosen manager should see it as **Assigned**.
3. As HR, choose a different manager beside an unfinished review and click **Reassign**. It moves to the new manager's list. Saved draft answers carry over, and the old manager loses access.

Shared demo records may have changed since seeding. Pick an employee without an active review; keep team records intact.

## Try employee results and PDFs

I use a separate local demo for upload tests so I don't change the team's shared reviews.

1. Sign in as **Taylor**, click **My results**, then **Open PDF** to try the sample download. **Read result** shows the completed answers, reviewer, and date.
2. Sign in as **Casey** and open **My results**. The completed review is readable with **No PDF attached**.
3. Sign in as **HR**, open **Assignments**, and click **Read review** beside Casey's **Completed** review. Choose a fictional PDF under 10 MB and click **Upload PDF**. Wait for **PDF uploaded.**, then click **Open signed PDF**.
4. Sign back in as **Casey**. **My results > Open PDF** now opens the uploaded file. Another employee's direct link should be denied.

Only HR can upload, and only after completion. Each review allows one PDF. New uploads are saved in MongoDB, so the file is available through the shared database too. Completed answers stay locked.

## Where our parts stand

| Person | What I need us to work on | First file |
| --- | --- | --- |
| My part | Keep the sign-in and manager review workflow working. | `client/src/pages/ReviewWorkflow.jsx` |
| Tasfiah | Form creation/editing works. Keep validation, rollback, and in-use protection passing. | `client/src/pages/FormBuilder.jsx` |
| Ahmet | Assignment/reassignment works. Keep validation, draft carryover, and access checks passing. | `client/src/pages/Assignments.jsx` |
| Govinda | Dashboard works. Keep the list, empty, retry, denied, and timing checks passing. | `client/src/pages/ManagerDashboard.jsx` |
| Lucille | Employee results and PDFs work. Keep upload, download, failure, and access checks passing. | `client/src/pages/EmployeeResults.jsx` |

I wrote the feature notes and follow-up Codex prompts in [TEAM_HANDOFF.md](docs/TEAM_HANDOFF.md). I also left a [10-minute final demo outline](docs/DEMO_OUTLINE.md) and [verification notes](docs/VERIFICATION.md).

## What I worked on

I took the lead on ReviewFlow and organized the work so everyone knew where to start. I divided the features between Tasfiah, Ahmet, Govinda, and Lucille, with starting files, demo accounts, and tests for each person. That helped us work separately and bring our changes together.

My main part was sign-in and permissions (US-08), saving and reopening drafts (US-01), and completing reviews (US-02). Managers can save unfinished feedback, come back later, and fix missing answers without starting over. Completion requires confirming the employee discussion. It saves the reviewer and completion time, locks the answers, and makes the result available to the employee. If a save fails, the last saved version stays intact.

I also set up the shared MongoDB database and demo data, added Start Platform and Clear Ports, and wrote the setup and handoff notes. Everyone can run the app without managing two terminals.

The latest checks passed **50 API tests, 14 browser tests, and all 9 launcher tests**. My three stories are complete, and the team's merged work now covers **10 of 10 MVP stories**. We still need the remaining manual quality checks and the final report and recording.

## Keeping our code readable

I expanded the React, CSS, and shared server files so we can read and edit them together. `client/src/App.css` has labeled sections for buttons, layout, forms, messages, and mobile styles. The dropdown icon lives in its own SVG file.

Please edit the source in `client/src`; `client/dist` gets rebuilt automatically. Use these commands to keep the formatting consistent:

```powershell
npm run format
npm run format:check
```

`format` tidies the files. `format:check` checks them without changing anything. If a fresh Windows checkout reports line-ending differences, run `format` once, then check again. I put the shared code rules and troubleshooting details in [DEVELOPMENT.md](docs/DEVELOPMENT.md).

## Tests I want you to run

```powershell
npm test
npm run build
npx playwright install chromium
npm run test:browser
npm run test:launcher
```

The December 7 app checks passed **50 API tests and 14 browser tests**, plus the production build and formatting check. Extra HTTP checks confirmed that edited form names, text, and dropdown options survive reload, and invalid edits preserve the saved form. Tests use isolated databases and ports, leaving normal demo and shared reviews alone.

The December 7 launcher run passed **9/9**, including saved-draft restart, safe cleanup, fresh-demo backups, and two app instances sharing a test database. I still need manual checks for keyboard/focus use, UC-01 through UC-05 in the latest Chrome/Firefox/Edge, and real elapsed 15-minute idle sessions. Shared-network list timing and PDF access from two physical laptops also remain unverified. See [VERIFICATION.md](docs/VERIFICATION.md) for the measured results and limits.

I've recorded the verified results in [VERIFICATION.md](docs/VERIFICATION.md). If you're using my existing test browser on this machine, use the command in [DEVELOPMENT.md](docs/DEVELOPMENT.md#using-my-existing-test-browser).

## Starting over for a demo

Normal Start and Clear Ports keep your saved work. If you need the original sample reviews back, I put the [explicit reset steps in DEVELOPMENT.md](docs/DEVELOPMENT.md#resetting-the-demo).

**Reset deletes the local demo accounts, reviews, answers, PDF records, and sessions. It is not needed for normal startup.**

## Final submission — Milestone 5

The assignment targets **about 90% of the planned MVP stories**. I count a story only when its full M2 acceptance criteria work in the running app. Stretch stories stay separate.

Before we submit, I need us to check these items:

- [ ] **Report:** `Team02- Final Report.pdf`. Include the project/team names, overview, changes since M4, and a story table grouped by role with M2 IDs, descriptions, Complete/Incomplete status, fraction, percentage, and any scope changes. Say what is missing or unverified; list stretch goals separately.
- [ ] **Design and evidence:** explain the stack and component connections, changes since M3, and updated diagrams/screens. Reference unchanged artifacts by name or ID. For **UC-01 through UC-05**, give the action/input, expected result, observed result, and pass/fail, including validation/failure cases. For **every NFR**, include its ID, target, method, and actual result; mark anything untested **Unverified** with a reason.
- [ ] **Contributions:** describe our joint work and have each person write their own contribution account with relevant IDs. Keep the required split: **25% joint + 15% each** for me, Tasfiah, Ahmet, Govinda, and Lucille = **100%**.
- [ ] **Video:** `Team02- Final Demo`, approximately **10 minutes**. Everyone says their name and shows/explains their contribution. Show actions and results with use-case/story IDs, at least one validation or failure case and its effect on saved data, and where any incomplete critical workflow stops. Use the [final demo outline](docs/DEMO_OUTLINE.md).
- [ ] **Matching code:** after final checks, run `git rev-parse HEAD` and put that exact GitHub commit link (or a matching release tag) in the report. Record the demo from that version. Give the instructor and TA repository access.
- [ ] **Upload:** one of us submits both the report PDF and narrated video on Brightspace. Keep credentials and the supplied assignment/report PDFs out of Git.

**Due Monday, December 7, 2026. The assignment allows submission without penalty through Thursday, December 10 at 11:59 p.m.** These checkboxes track the hand-in work; passing app tests doesn't mean the report, recording, access, or upload is finished.
