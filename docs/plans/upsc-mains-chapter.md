# Plan: UPSC Mains web app chapter (inside pages/work/upsc-pro.html)

Owner request (2026-12-22): turn the owner's Mains web app screens into a clean case study chapter on the UPSC.PRO page, same layout as the rest. Do not use every image. The admin app cannot be shown: say so, and offer a Figma walkthrough.

## Facts and honesty
- Copy below comes from the owner's description, the screens and the earlier PDFs. Do not add research numbers, outcomes or quotes. The product is in testing, so there are no usage results.
- Screens carry sample content (test names, task names, answers, amounts). The page says so once, in the caption of the first screen.
- Dates: Mar to Aug 2024. Status: designed and handed over, in testing.

## Images: assets/images/projects/upsc-pro/mains/ (18 used of about 140, WebP)
| File | Size |
|---|---|
| home | 1559x1245 |
| explore, cart | 1559x1109 |
| study-plan | 1559x1179 |
| question-bank, create-subjects, create-customise, answer-in-app, answer-upload, question-report, tutor, prelims-question | 1440x1024 |
| test-mode, answer-mode | 1440x889 |
| result | 1440x2132 |
| report-summary, report-trend, report-benchmark | 1190x1684 |
| prelims-result | 1440x1310 |

## Page order after the change
01 to 09 stay. Section 10 gains two web screens. Then the Prelims close band, then the NEW Mains chapter (11 to 15), its close band, then Admin (16), Impact (17), Reflection (18).

Side index groups: UPSC.PRO (01 to 05), Deep dive: Prelims (06 to 10), Deep dive: Mains (11 to 15: Why web, Structure, Study plan, Answer writing, Evaluation), Back to UPSC.PRO (16 Admin, 17 Impact, 18 Reflection). Check that 18 items plus 4 labels fit a 1280x720 window; tighten the spacing if not.

## Edits to existing sections
- **04 ecosystem, Mains card:** replace mockup-mains-laptop.jpg with mains/home.webp cropped to the top (object-position top). Link "Deep dive below" to #mains.
- **04 ecosystem, Admin card:** remove mockup-admin-laptop.jpg. Use a quiet panel with a lock icon and "Internal product". Link "Why it is not shown" to #admin.
- **10 Web:** add stage--pair with prelims-question and prelims-result. Caption: "Prelims on the web: the question palette stays beside the question, and results open into rank, percentile and accuracy." Remove the old "Optional web screens" comment. Align both to the top.
- **Prelims close band:** link to #mains, text "Next: the Mains web app".
- **Impact:** remove the figure with the two laptop mockups. Its text becomes: "The Mains web app and the Admin platform are designed, developed and handed over. Both are in internal testing before public rollout."
- Delete both laptop mockup files if nothing else uses them.

## Chapter opener (id="mains", same component as #deepdive)
Label "Deep dive". H2 "UPSC Mains web app". Text "The written half of the exam, moved online without losing the pen." Facts: When Mar to Aug 2024 / Platform Web / Status In testing.

## 11 Why web (id="m-context")
Eyebrow "11 &middot; Why web". H2 "A pen and paper exam". Sub "Mains is written by hand, so a phone was the wrong place for it."
- P: "Prelims is multiple choice. Mains is long written answers, marked by a person. LA Excellence wanted students to practise it online too, and that needed a bigger screen, more time and a way to keep handwriting in the loop."
- P: "In our research, 60% of Mains aspirants lacked structured answer writing, with little access to model answers and feedback. That became the brief."
- Tiles (3): "Write" / "Practise full answers, typed or by hand." ; "Get marked" / "Receive real feedback from an evaluator." ; "Stay on plan" / "Know what to study today, across every program."
- Trade-off: "We kept Mains off the mobile app and put it on the web, along with the Prelims question bank. Students get one place for both exams, but long answer practice needs a laptop."

## 12 Structure (id="m-structure")
Eyebrow "12 &middot; Structure". H2 "One home for the whole preparation". Sub "Six places in the sidebar, and a home that answers: what now?"
- Chips: Home, My Programs, Prelims Q-Bank, Mains Q-Bank, My Materials, My Attendance.
- Stage: home.webp. Caption: "Home: programs, progress and the next tasks in one view. Names, numbers and answers in these screens are sample content."
- Insights (2 columns, 4 cards): "New programs first" / "Recently launched programs sit on top, and can be hidden." ; "Progress at a glance" / "Counts for programs, materials, Prelims tests and Mains tests." ; "Behind or ahead" / "Each program shows tasks done and flags when a student slips behind." ; "Today's work" / "Upcoming tasks sit on a week calendar, beside notifications."

## 13 Study plan (id="m-plan")
Eyebrow "13 &middot; Programs and study plan". H2 "From buying a course to knowing today's task". Sub "A program is only useful if it turns into a plan."
- P: "Students choose from six categories: Foundation, Value Addition, Interview, Personalized Mentorship, State Service Exam and Others. They can add several programs to one cart, reserve a seat by booking instead of buying, and pay by UPI or QR code."
- Stage pair: explore.webp, cart.webp. Caption: "Pick programs by category, then see the savings before paying."
- P: "Every program then becomes a study plan. The task board sorts work into Overdue, Today, Upcoming and Done, and the same tasks can be read as a board, a list or a day by day line."
- Stage: study-plan.webp. Caption: "The task board, with colour marking the kind of task."
- H3 label "Seven kinds of task", chips: Test, Meeting, Reading, Revise, Target, Catch up, Study hall.

## 14 Answer writing (id="m-write")
Eyebrow "14 &middot; Answer writing". H2 "Type it, or write it by hand". Sub "The key decision in the product."
- P: "The real exam is handwritten, but typing is quicker for daily practice. Instead of choosing for students, we ask two short questions before every test."
- Stage pair: test-mode.webp, answer-mode.webp. Caption: "First the test mode, then the answer mode. The choice can be remembered."
- diff table, head "Choice" with "What it does" (use the .diff style):
  - Tutor mode: Explanations, references and a model answer for each question. No timer and no result.
  - Exam mode: A strict time limit and no help, like the real paper.
  - In app answering: Type each answer beside a question palette, and submit online.
  - Download and upload: Print the paper, write by hand, then upload the answer sheet as a PDF.
- P: "Students can also build their own test from the question bank."
- Viewer (tabs, new "strip--web" strips of wide screens), aria-label "Mains test flows":
  - Tab "Create a test": question-bank "Start from the Mains question bank", create-subjects "Choose papers, then subjects", create-customise "Pick unused, incorrect or favourite questions"
  - Tab "Answer in the app": answer-in-app "Type the answer, with time and question palette in view"
  - Tab "Write by hand": answer-upload "Download the paper, write it, upload the answer sheet"
  - Tab "Tutor mode": tutor "References and a model answer beside every question"
- Trade-off: "Supporting handwriting means a slower path: print, write, scan, upload. We kept it because it is the closest practice to the real exam."

## 15 Evaluation (id="m-evaluate")
Eyebrow "15 &middot; Evaluation". H2 "Honest about marks that are not final". Sub "A person marks Mains, so results take time."
- P: "A written answer cannot be scored instantly. An evaluator checks it in the admin platform, so the student needs to know where things stand at every step."
- Stage flow (.flow chips): Submitted, Result pending, Tentative evaluation, Final result (end), Re-evaluation on request. Put "Final result" as the --end node, and write the re-evaluation in the caption: "Students can ask for a re-evaluation from the result page."
- "dash" style layout in a stage: result.webp on the left (class "dash dash--web", larger column), notes on the right:
  - "Tentative, and labelled" / "A clear note says the evaluation is still under review."
  - "Marked answer sheet" / "Students download their own sheet and the evaluated copy."
  - "Feedback in four parts" / "Intro, content, conclusion and clarity, each scored out of five."
  - "Compared with others" / "Rank, percentile, and the score against the topper and the average."
  - "Re-evaluate" / "One link to ask for another look."
- Stage: question-report.webp. Caption: "Each question opens into references, a model answer and the evaluator's feedback."
- P: "Over many tests, results add up to a performance report students can download as a PDF, by paper and by subject."
- Stage with three portrait pages (stage--grid stage--3): report-summary, report-trend, report-benchmark. Caption: "Report pages: summary, trend by paper, and score benchmark."

Close band: "End of deep dive: UPSC Mains", link "Back to UPSC.PRO" to #admin.

## 16 Admin (id="admin")
Eyebrow "16 &middot; Admin platform". H2 "The part I cannot show". Sub "Internal tools, kept private."
- P: "Behind both student products is Laex.pro, the platform LA Excellence's team uses to manage content, evaluate answers, publish ranks and run tests. I designed it, but it shows how the institute works internally, so its screens are not published here."
- Callout (.tradeoff): "Want to see it? I can walk you through the Figma files on a call." with a link to ../contact.html ("Get in touch").

## Reflection additions
- Add one point: "Respect the medium. Mains is a handwritten exam, so the best digital answer included a printer."
- OWNER: confirm this line and the two Mains trade-offs.

## CSS needed (case-upsc.css)
- .strip--web: items about 88% wide on phones, 1 per view up to 1280px at a readable size (about 80%), so the next screen peeks. A strip with one item is full width, with no buttons or count.
- .dash--web: columns about 1.1fr / 1fr from 810px; image not capped at 17rem; align start.
- .eco__media--private: soft accent tint, centred lock icon and label.
- Screens get radius-md and a 1px border. Phones: pairs stack.

## Rules
No em or en dashes. Relative paths. width/height and lazy on all images. Real alt text. Both themes. Reduced motion as before.
