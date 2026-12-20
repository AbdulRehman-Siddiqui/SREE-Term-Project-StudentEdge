# Student-Edge v1.0 screenshots

**Overview:** `all-screens.png` puts every screen on one image (built by `scripts/screenshots/contact-sheet.mjs`).

Screens captured from the running app, one file per screen, named by the Jira story it proves.

**How they were taken.** There was no Android emulator or phone on the build machine, so these come from the Expo **web** build (`npm run web`), driven by Playwright in a 360×800 phone viewport (2× pixel density). The app ran against the Firebase Emulator Suite with demo data. The Android bundle is the same code (`expo export --platform android` builds cleanly), but the camera, gallery and Android PDF save were not exercised.

**Demo data.** `npm run seed`, then `scripts/screenshots/seed-demo.mjs` and `scripts/screenshots/seed-interests.mjs`:

- five alumni posts from two alumni
- four lost & found items with photos (simple generated placeholder images, made by `make-photos.mjs`)
- five faculty slots with pending, approved and rejected requests
- a saved CV for the student Ayesha Khan
- the student Hina Raza reported by 3 different users
- five "I'm interested" responses on the alumnus's posts (`seed-interests.mjs`)
- lost & found responses: one "I found this" and two "This is mine" (`seed-responses.mjs`, which also checks the security rules)

To reproduce, run the emulators, the seed scripts and the web app, then `node scripts/screenshots/capture.mjs '{"hina":"<uid>","usman":"<uid>"}'`. `seed-demo.mjs` prints both uids.

| File | Story | What it proves |
|---|---|---|
| `STUD-1-login.png` | STUD-1 | Sign-in screen: Microsoft login for students and faculty, alumni entry points, dev-mode test accounts |
| `STUD-1-student-home.png` | STUD-1 | Student signed in through the Microsoft (emulator) flow lands on their role home with student tabs |
| `STUD-1-faculty-home.png` | STUD-1 | Faculty account detected as faculty: amber accent and faculty tabs |
| `STUD-2-alumni-registration.png` | STUD-2 | Alumni registration step 1: name, roll number, personal email |
| `STUD-2-otp.png` | STUD-2 | Step 2: 6-digit code sent by email, 10-minute countdown, "max 5 attempts" |
| `STUD-2-set-password.png` | STUD-2 | Step 3 after the code was verified: set a password |
| `STUD-3-feed.png` | STUD-3 | Real-time alumni feed, newest first, with filters and the "I'm interested" button |
| `STUD-4-create-post.png` | STUD-4 | Alumnus creating a referral post |
| `STUD-4-alumnus-feed-interest.png` | STUD-4 | Alumnus sees their own post with a Delete button and the number of interested students |
| `STUD-4-interested-students.png` | STUD-4 | Alumnus list of students who tapped "I'm interested", each with an email action (no phone numbers) |
| `STUD-9-faculty-slots.png` | STUD-9 | Faculty office-hour slots: open and booked, add and delete |
| `STUD-9-faculty-add-slot.png` | STUD-9 | Adding a slot inside office hours (date, start time, length) |
| `STUD-5-cv-home.png` | STUD-5 | CV tab: progress across the 5 sections and the entry points to edit and preview |
| `STUD-5-cv-form.png` | STUD-5 | Guided CV form, personal details step |
| `STUD-5-cv-form-education.png` | STUD-5 | Guided CV form, education step |
| `STUD-6-cv-preview.png` | STUD-6 | CV preview built by the fixed template, with an Edit link per section |
| `STUD-6-exported-pdf.png`, `STUD-6-exported-cv.pdf` | STUD-6 | The exported PDF (see note 1) |
| `STUD-7-lost-and-found-list.png` | STUD-7 | Lost & found list with photos and the "Report lost" / "Report found" buttons |
| `STUD-7-report-item-form.png` | STUD-7 | Report form: kind, photo, description, location |
| `STUD-7-i-found-this.png` | STUD-7 | On someone else's item: separate "I found this" and "This is mine" buttons (here "I found this" is already sent) |
| `STUD-7-reporter-sees-response.png` | STUD-7 | The reporter's own item shows "1 found it · 1 say it is theirs" and Mark as resolved |
| `STUD-7-item-responses.png` | STUD-7 | The reporter's responses list: who found it and who says it is theirs, each with an email button |
| `STUD-8-report-user.png` | STUD-8 | Reporting a user with a reason and details |
| `STUD-8-admin-reports.png` | STUD-8 | Admin moderation: user escalated after 3 distinct reporters, with the reasons and a Dismiss action |
| `STUD-10-open-slots.png` | STUD-10 | Student view of open counselling slots, with the teacher's name on each (see note 3) |
| `STUD-10-my-requests.png` | STUD-10 | Student's requests with Pending and Approved status and Withdraw |
| `STUD-10-faculty-requests.png` | STUD-10 | Faculty request inbox: approve or reject, plus decided requests |

## Notes

1. **PDF:** on web, the app hands the CV HTML to the browser print dialog, which a script cannot drive. `STUD-6-exported-cv.pdf` is printed by Chromium (`scripts/screenshots/export-cv-pdf.ts`) from the same pure functions the app uses (`buildCv` and `renderCvHtml`) and the same saved CV, so its content matches the in-app export. `STUD-6-exported-pdf.png` is an image of its first page. On Android, the app saves the PDF with expo-print plus a folder picker; that path was not run here.
2. **Item detail:** v1.0 has no separate item screen. Each card in the list shows the full item (photo, kind, status, description, location, reporter).
3. **Faculty list:** v1.0 has no separate faculty directory. Students pick a teacher through the open-slots list, which names the teacher on every slot.
4. **Item photos:** they are generated placeholder images, not real photos. The upload path is the same Firebase Storage flow the app uses.

## v1.0 coverage check (Phase 2, 2026-12-20)

All 10 v1.0 stories have at least one clear, fully loaded screenshot with clean demo data:

| Story | Screenshots |
|---|---|
| STUD-1 | 3 |
| STUD-2 | 3 |
| STUD-3 | 1 |
| STUD-4 | 3 |
| STUD-9 | 2 |
| STUD-5 | 3 |
| STUD-6 | 3, including the PDF |
| STUD-7 | 6 |
| STUD-8 | 2 |
| STUD-10 | 3 |

None were missing or poor, so none were retaken. `all-screens.png` is the contact sheet.

## Phase 2 screenshots (`phase2/`)

| File | Story | Shows |
|---|---|---|
| `10-ai-suggestions.png` | STUD-11 | Improve with AI: real Gemini rewrites, before/after per field |
| `11-ai-suggestions-tips.png` | STUD-11 | Experience suggestion, tips card, Apply / Ask again |
| `12-ai-unavailable-error.png` | STUD-11 | AI service unreachable: "AI suggestions are unavailable right now. Your CV is unchanged." with Continue with my CV and Try again |
| `13-preview-after-continue.png` | STUD-11 | The preview opened through "Continue with my CV": the unchanged template CV |
| `14-preview-after-continue-bottom.png` | STUD-11 | The same preview, scrolled down: Improve with AI, Save as PDF and Edit still available |
| `15-exported-cv.pdf`, `15-exported-pdf.png` | STUD-11 | The exported PDF of the same CV, made with the app's template functions (see note 1) |
| `20-report-user-screen.png` | STUD-12 | Report screen after the refactor (rules from the moderation service) |
| `21-report-duplicate-refused.png` | STUD-12 | A second report by the same reporter is refused by the service |
| `22-admin-reports-3-reporters.png` | STUD-12 | Admin Moderation: Hina Raza escalated at 3 distinct reporters |
| `23-dismiss-confirmation.png` | STUD-12 | The dismiss confirmation dialog |
| `24-report-dismissed.png` | STUD-12 | After confirming: "Report dismissed.", and the queue is empty |

**Retaking them:**
1. Seed the emulators with `SEED_PROJECT=<emulator project>` for `scripts/seed.mjs` and `scripts/screenshots/seed-*.mjs`.
2. Run `seed-phase2-cv.mjs <project>`.
3. Run `capture-phase2-ai.mjs <appUrl>` and `capture-phase2-moderation.mjs '<ids json>' <appUrl>`.
