# My 4–5 minute demo outline

I've verified **6/10 MVP stories** on `main`: US-01, US-02, US-04, US-06, US-08, and US-10. This walkthrough now includes Govinda's dashboard and Ahmet's real assignment/reassignment workflow.

Before recording, I'll use a separate local demo with the README accounts so I can repeat the walkthrough without changing the team's shared records. I'll have HR, manager, and employee browser profiles ready. Casey needs no active review, and Jordan's review needs to be unfinished. I'll identify each story by ID as I show it.

| Time | Story | What I'll do | Visible result |
| --- | --- | --- | --- |
| 0:00–0:20 | US-08 | I'll show a wrong-password error, then sign in as HR. | Failed sign-in stays on the login screen; successful sign-in shows HR navigation. |
| 0:20–0:55 | US-06 | In Assignments, I'll choose Casey, my demo manager, and Team growth review, then click Assign review. | Save confirmation and a new Assigned review in the manager's list. This is a real HR action. |
| 0:55–1:25 | US-10 | I'll reassign Casey's unfinished review to Riley. | Casey disappears from my manager's list and appears in Riley's. The old manager's direct link is denied. I'll point out that saved drafts carry over. |
| 1:25–1:55 | US-04 | I'll show Assigned reviews, its employee names/statuses and working editor link, then the empty-manager account. | Each manager sees their own list; the empty account shows No assigned reviews. |
| 1:55–2:35 | US-01 | As my demo manager, I'll open Jordan's review, enter text and a rating, leave the goal blank, and save. I'll sign out and back in. | Actual questions, save confirmation, and saved answers after reopening. |
| 2:35–3:00 | US-02 privacy | I'll check Jordan's results and paste the draft link in the employee profile. | No completed result; direct access to the draft is denied. |
| 3:00–3:40 | US-02 | I'll try to complete with the goal blank and discussion unchecked, then correct both and complete. | Both errors appear without losing my text; completion shows the manager, timestamp, discussion confirmation, and locked answers. |
| 3:40–4:05 | US-02 employee result | I'll refresh Jordan's My results and open Read result. | The completed answers are immediately readable without a PDF. |
| 4:05–4:45 | US-04/06/10 and regression evidence | I'll show the API and browser test results for retry/access states, invalid assignments, completed-review reassignment rejection, stale editors, failed saves, and locked writes. | Passing checks support the error paths. I'll state 6/10 and identify the remaining form and employee/PDF stories. |

US-03, US-05, US-07, and US-09 remain incomplete on `main`. I won't count a sample form or PDF record as those features working. Before submission, I'll make sure each person has written their own contribution statement and every completed story appears in the recording.
