# My 4–5 minute demo outline

I've verified **8/10 MVP stories** on `main`: US-01, US-02, US-03, US-04, US-06, US-07, US-08, and US-10. This walkthrough includes Govinda's dashboard, Ahmet's assignments, and Lucille's employee results and PDFs.

Before recording, I'll use a separate local demo with the README accounts so I can repeat the walkthrough without changing the team's shared records. I'll have HR, manager, and employee browser profiles ready, plus a fictional PDF under 10 MB. Casey needs no active review, and Jordan's review needs to be unfinished. I'll identify each story by ID as I show it.

| Time | Story | What I'll do | Visible result |
| --- | --- | --- | --- |
| 0:00–0:20 | US-08 | I'll show a wrong-password error, then sign in as HR. | Failed sign-in stays on the login screen; successful sign-in shows HR navigation. |
| 0:20–0:50 | US-06 | In Assignments, I'll choose Casey, my demo manager, and Team growth review, then click Assign review. | Save confirmation and a new Assigned review in the manager's list. This is a real HR action. |
| 0:50–1:15 | US-10 | I'll reassign Casey's unfinished review to Riley. | Casey disappears from my manager's list and appears in Riley's. The old manager's direct link is denied. I'll point out that saved drafts carry over. |
| 1:15–1:40 | US-04 | I'll show Assigned reviews, its employee names/statuses and working editor link, then the empty-manager account. | Each manager sees their own list; the empty account shows No assigned reviews. |
| 1:40–2:20 | US-01 | As my demo manager, I'll open Jordan's review, enter text and a rating, leave the goal blank, and save. I'll sign out and back in. | Actual questions, save confirmation, and saved answers after reopening. |
| 2:20–2:40 | US-03 privacy | I'll check Jordan's results and paste the draft link in the employee profile. | No completed result; direct access to the draft is denied. |
| 2:40–3:20 | US-02 | I'll try to complete with the goal blank and discussion unchecked, then correct both and complete. | Both errors appear without losing my text; completion shows the manager, timestamp, discussion confirmation, and locked answers. |
| 3:20–3:40 | US-03 | I'll refresh Jordan's My results and open Read result. | The completed answers, reviewer, and date are immediately readable without a PDF. |
| 3:40–4:15 | US-07 | As HR, I'll open Jordan's Completed review from Assignments, choose my fictional PDF, and click Upload PDF, then Open signed PDF. | PDF uploaded confirmation and a working authorized PDF link. |
| 4:15–4:35 | US-03 with PDF | As Jordan, I'll refresh My results and open the PDF. I'll try the same link as Casey. | Jordan can open the file; Casey gets access denied. Answers remain locked. |
| 4:35–4:55 | Regression evidence | I'll show the 43 passing API tests and 11 passing browser tests, including failed saves, upload retry, and access checks. | I'll state 8/10, with form creation and editing still remaining. |

US-05 and US-09 remain incomplete on `main`; seeded forms don't prove creation or editing. Stretch stories stay separate. Before submission, I'll make sure each person has written their own contribution statement and every completed story appears in the recording.
