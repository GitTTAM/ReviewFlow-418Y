# What I need each of you to work on

I've put the shared review workflow in place. I can sign in, save a draft, come back to it, and complete it so the employee can read the result. Govinda's dashboard, Ahmet's assignments, and Lucille's employee/PDF workflow are now on `main`. I've verified 8/10 MVP stories. I need us to keep those working while Tasfiah finishes form creation and editing.

Double-click `start_platform.bat` to get running. All demo passwords are `ReviewFlow!2026`. I gave each feature its own React file, route file, shared helpers, and test file so we can work without constantly editing the same files. Please keep the existing review editor working and check access on the server in every new endpoint.

For our shared database, use the private `.env` block I send you and have your public IP approved first. I put the [setup in the README](../README.md#shared-database-setup). After packages are installed, `npm run check:shared` checks your connection without changing records. Atlas credentials connect the database; the demo accounts above sign into the app.

## My part: US-08, US-01, US-02 / UI-01, UI-04

I'm handling sign-in, saving drafts, and completing reviews. I also added the basic employee reading page so we can demonstrate the full handoff after completion.

- **Open first:** `client/src/pages/ReviewWorkflow.jsx`. My shared save function is `saveReview()` in `server/src/services/reviewWorkflow.js`.
- **First step:** try the README walkthrough before changing anything that touches saving or permissions.
- **Account:** `matt.manager@example.test`, then `jordan.employee@example.test`.
- **What you should see:** Home > Open review; saved answers, missing-answer errors, locked completion, and an employee-readable result.
- **How to test:** `npm test`, `npm run build`, and `npm run test:browser`. I need the rollback, access, and lock checks to keep passing.
- **Follow-up Codex prompt:** "Inspect `client/src/pages/ReviewWorkflow.jsx`, `server/src/services/reviewWorkflow.js`, and `server/test/workflow.test.js`. Keep my US-01/02/08 workflow working. Run the manager-to-employee walkthrough and report only fully verified M2 stories. Do not push."

## Tasfiah: US-05/09 / UI-02

Tasfiah, I need you to build the form creator and editor. I left the form list and sample questions ready for you.

- **Open first:** `client/src/pages/FormBuilder.jsx`; your backend file is `server/src/routes/forms.js`.
- **First change:** add name and question fields using **Unused practice form**, then wire up create/edit saves. Support text questions and dropdown options. Keep typed entries when validation fails.
- **Account and screen:** `hr@example.test`; `/hr/forms` and `/hr/forms/:id`.
- **What you should see:** **Team growth review** is in use; **Unused practice form** is editable once your controls work. Valid changes should appear in the list. Missing names/questions should show errors. An in-use form must keep its original definition.
- **Shared function:** call `validateFormDefinition({ actor, name, questions, existingFormId, session })` in `server/src/services/formDefinitions.js`. Use `getForms()` / `apiRequest()` in `client/src/api.js`. Save the form and questions in one transaction, and protect against an assignment arriving during an edit.
- **How to test:** start with `node --test server/test/forms.test.js`, then `npm test`. I need successful create/edit, missing fields, dropdown validation, non-HR denial, in-use protection, and failed-save rollback covered. Add browser cases in `client/test/forms.spec.js`.
- **Follow-up Codex prompt:** "I need US-05/09 implemented in `client/src/pages/FormBuilder.jsx` and `server/src/routes/forms.js`. Call `validateFormDefinition` from `server/src/services/formDefinitions.js` inside atomic writes. Use hr@example.test and Unused practice form. Protect forms already used by any review, including concurrent assignment. Extend `server/test/forms.test.js` and keep the existing review workflow passing. Do not push."

## Ahmet: US-06/10 / UI-05

Ahmet, your assignment and reassignment workflows are on `main`. I need you to keep the validation, draft carryover, and manager-access checks working as we finish the other features.

- **Open first:** `client/src/pages/Assignments.jsx`; your backend file is `server/src/routes/assignments.js`.
- **First step:** run the assignment tests and check an HR assignment through both managers' dashboards before changing this workflow.
- **Account and screen:** `hr@example.test`; `/hr/assignments`. Check the manager side with `matt.manager@example.test` and `riley.manager@example.test`.
- **What you should see:** Jordan is assigned to my demo manager; Jamie is assigned to Riley. Casey has a completed review and no active one, so you can use that account for a new assignment. Your new review should appear as Assigned. Missing choices, self-review, duplicate active assignments, and completed reassignment must show errors without changing records.
- **Shared function:** call `validateAssignment({ actor, employee, manager, form, existingReview, session })` in `server/src/services/assignments.js`. Use a transaction. Reassignment must check the current manager/version and increment `Review.version`, so an old editor can't overwrite it. Govinda can use `assignedReviewFilter()` for the updated lists.
- **Decision (Ahmet):** saved draft answers carry over to the new manager on reassignment, so no work is lost. The old manager loses access right away, and old editor tabs get a version conflict. Tested in `server/test/assignments.test.js`.
- **How to test:** run `node --test server/test/assignments.test.js`, then `npm test` and `npx playwright test client/test/assignments.spec.js`. Existing cases cover real assign/reassign, missing choices, self-review, duplicates, old/new manager access, completed rejection, draft carryover, and stale editors.
- **Follow-up Codex prompt:** "Maintain US-06/10 in `client/src/pages/Assignments.jsx` and `server/src/routes/assignments.js`. Keep validateAssignment, transactional writes, Review.version checks, draft carryover, and old-manager denial working. Run `server/test/assignments.test.js` and `client/test/assignments.spec.js` alongside the existing review workflow. Do not push."

## Govinda: US-04 / UI-03/07/08

Govinda, your assigned-review dashboard is on `main`. I need you to keep the own-review list, editor links, empty state, retry, access denial, and response-time checks working as the other features come in.

- **Open first:** `client/src/pages/ManagerDashboard.jsx`; your backend file is `server/src/routes/dashboard.js`.
- **First step:** run the dashboard tests, then check the populated and empty manager accounts before changing the screen.
- **Account and screen:** `/manager/reviews`; `matt.manager@example.test` for an assignment, `riley.manager@example.test` for a different manager, and `empty.manager@example.test` for no assignments.
- **What you should see:** only that manager's assignments, with Assigned/In progress/Completed status. I need an empty message, a load-error screen with **Try again**, and access denied for another manager's review. Don't leave an old or incorrect list visible after a load failure.
- **Shared function:** use `assignedReviewFilter(user)` in `server/src/permissions.js` and `getAssignedReviews()` in `client/src/api.js`. Link unfinished reviews to `/reviews/${review._id}/edit` and completed reviews to `/reviews/${review._id}`. Use the shared `AccessDenied` component for 403 responses. Keep the manager's own employee result under `/employee/results`.
- **How to test:** run `node --test server/test/dashboard.test.js`, then `npm test` and `npx playwright test client/test/dashboard.spec.js`. The API suite includes 20 loads with 50 assignments, with at least 19 finishing under two seconds.
- **Follow-up Codex prompt:** "Maintain US-04 in `client/src/pages/ManagerDashboard.jsx` and `server/src/routes/dashboard.js`. Keep assignedReviewFilter, getAssignedReviews, the existing review links, and the empty/retry/denied states working. Run `server/test/dashboard.test.js` and `client/test/dashboard.spec.js`, including the NFR-03 timing check. Do not push."

## Lucille: US-03/07 / UI-06/09

Lucille, your employee results and signed PDF workflow are on `main`. I checked the M2 criteria for US-03/07. I need you to keep the three result states, upload retry, and private downloads working as we finish the forms.

- **Open first:** `client/src/pages/EmployeeResults.jsx`; the upload component is `client/src/pages/PdfSection.jsx`. The record component is `ReviewResult` in `client/src/pages/ReviewWorkflow.jsx`; your backend file is `server/src/routes/employee.js`.
- **First step:** run the PDF tests, then check Taylor's sample download and Casey's HR upload in a separate local demo. Give the screens a keyboard and small-screen check before changing them.
- **Accounts and screens:** `/employee/results`, `/reviews/:id`, `/api/reviews/:id/pdf`. Use `hr@example.test` for upload; `jordan.employee@example.test` for no completed result, `casey.employee@example.test` for completed without PDF, and `taylor.employee@example.test` for completed with PDF. Use `matt.manager@example.test` to check a manager's own employee result.
- **What you should see:** completed answers, reviewer, and date; a readable result without a PDF; and a working PDF link when attached. HR sees upload only on a completed review without a PDF. A failed upload shows an error and allows retry. Other employees' direct links stay denied, and completed answers stay locked.
- **Shared functions:** `employeeResultFilter` and `requirePDFRead` in `server/src/permissions.js`; `getReviewForUser` in `server/src/services/reviewQueries.js`; `validatePDFUpload` in `server/src/services/pdfs.js`. New uploads save bytes and metadata together in MongoDB, with a 10 MB file limit and one PDF per review. Keep CSRF and server permissions intact. Legacy local sample files still use the private authorized download route.
- **How to test:** run `node --test server/test/employee-pdf.test.js`, then `npm test` and `npx playwright test client/test/employee-pdf.spec.js`. Existing cases cover all three employee states, upload/download, invalid files, failed storage and retry, unfinished-review rejection, duplicates, manager-own-result access, and authorized/denied links.
- **Follow-up Codex prompt:** "Maintain US-03/07 in `client/src/pages/EmployeeResults.jsx`, `client/src/pages/PdfSection.jsx`, and `server/src/routes/employee.js`. Keep getReviewForUser, requirePDFRead, validatePDFUpload, completed-only HR upload, MongoDB file storage, private downloads, and all three employee states working. Run `server/test/employee-pdf.test.js` and `client/test/employee-pdf.spec.js` with the existing review workflow. Check keyboard and small-screen use. Do not push."
