# Pilot checklist and note templates

Written for the owner. Four things to do before the classroom pilot. Copy the note blocks into your own
file; send them back to the project with the other results. **Nothing in the app records any of this**: no
student names, no scores, no analytics. Write notes by hand, and do not write down a student's name; use
S1 to S5.

Links: replace `$URL` with the deployed address. Do the deployment checks in [DEPLOY.md](DEPLOY.md)
(sections 4, 6 and 7) first.

## (a) Real-phone test (one low-end Android phone, 30 minutes)

Steps:

1. Note the phone: make, model, Android version, browser and version, free storage, and whether Data Saver or
   Lite mode is on.
2. On Wi-Fi, open `$URL/lab/pendulum/` once. Start a stopwatch when you press enter; stop it when the first
   question appears. Note the time. Repeat on mobile data, if you can.
3. Open, once each: `$URL/lab/projectile/`, `$URL/theory/pendulum/`, `$URL/theory/projectile/`,
   `$URL/lab/pendulum/?mode=measure`, `$URL/lab/projectile/?mode=measure`.
4. Check the offline copy filled: browser menu, "Install" or "Add to Home screen" (note whether it is offered).
5. Switch on airplane mode. Reload each page from step 3. Note any that fail.
6. Offline, use each lab: answer one prediction question and watch the run; change two parameters; play and
   scrub; in Measure mode take three readings and press "Fit a line" (it needs 3 or more different lengths).
7. Time the longest run, offline: open
   `$URL/lab/pendulum/?debug=1&mode=advanced&lengthM=3&gravityMps2=1&amplitudeDeg=90&periods=20`. Note the
   compute time in the line it shows under the results, and whether the page stays responsive.
8. Rotate the phone. Zoom the browser to 200%. Note anything that overflows or hides a button.
9. Watch a 10-second playback. Does it look smooth, or jerky?
10. Try a locked link: `$URL/lab/pendulum/?mode=free&lengthM=2&lock=lengthM` (the length must be read-only).

Record:

```
Phone: ______  Android: ___  Browser: ______  Storage free: ___
First load, Wi-Fi: ___ s   Mobile data: ___ s
Install offered: yes / no
Offline reload worked: home / projectile / pendulum / theory x2 / Measure x2   (circle those that did)
Offline use worked: question / parameters / play / Measure fit:  ____
Longest run (debug): ___ ms   Page stayed responsive: yes / no
Playback smooth: yes / jerky (where): ____
Layout problems (portrait, landscape, 200%): ____
Anything that confused me: ____
```

## (b) Five-student task (pendulum, Measure mode)

Who: 5 students from the target age group who have not used the app. Alone or in pairs, 15 to 20 minutes
each, on a phone or a laptop. Open `$URL/lab/pendulum/?mode=measure` for them.

Say this, and nothing else about how to do it:

> "This is a pendulum. Your task is to find the strength of gravity, g, using the timing tool on the screen.
> The screen will tell you what to do. I will not help. If you get stuck, say so out loud, and carry on as
> best you can. Say what you are thinking as you go. There are no wrong answers: I am testing the page, not
> you."

The page's own task text (from `apps/site/src/lib/i18n/pendulum-measure.ts`) is: "Set the length and the
amplitude, then time several oscillations together with the stopwatch"; "Time at least 8 lengths spread from
about 0.1 to 3 m"; "Keep the amplitude the same for all the lengths in one set"; "Fit a line to T² against L.
Its slope is 4π²/g, so g = 4π² / slope"; and then "Choose 'Repeat at another amplitude'... and compare the
two slopes."

Your job: **observe silently.** Do not point, explain, read the screen aloud, or finish a sentence for them. If
a student is stuck for a full minute, ask only: "What are you looking for?" Note the time, the place, and what
they said. After the task, ask the five questions below.

Record (one block per student):

```
Student S_ (age __, used a phone for school work: yes / no)   Device: ____   Time to first reading: __ min
Completed a fit: yes / no   Time to fit: __ min   Number of lengths timed: __   Repeated at another amplitude: yes / no
Where they hesitated (screen, time, what they said / did): ____
Words they did not understand (exact): ____
Buttons they did not find, or pressed wrongly: ____
What they said g was: ___ (true value is shown only after "Reveal true values")
Did they understand why the answer at the large amplitude was low? yes / partly / no   Their words: ____
After: (1) What was the hardest part? (2) What did the screen not tell you? (3) What would you change?
       (4) Did you learn something? What? (5) Would you use this on your own phone? Why / why not.
```

What to look for: where the first minute went; whether the Instrument, Data and Graph steps were found
without help; whether "T² against L" and "slope" were understood; whether the reveal text ("the error bar is
precise but the model is wrong") made sense to them.

## (c) Teacher conversation (2 or 3 teachers, 20 minutes each)

Show them the link and the projector view (`$URL/lab/projectile/?mode=free&view=projector`). Let them click.
Ask these six questions, in order, and write down their words:

1. How do you teach this topic today, and what do you do with a practical when there is no equipment?
2. Looking at this, would you use it in class? In which lesson, and in what way (projected, on student
   phones, set as homework)?
3. Which syllabus board, class and chapter would you attach it to? (Write the exact words they use: we do not
   have confirmed syllabus codes yet.)
4. What is wrong, missing, or confusing in what you saw: a question, an explanation, a term, a number?
5. Would you send the link, or the embed, to your students? What would you want to lock or set for them
   first? (Show the page `$URL/teacher/`.)
6. What stops you using this in your school: phones, data, language, time, trust in the physics, anything else?

Record:

```
Teacher: T_ (subject, school type, years teaching)   Board / class: ____
Q1 today: ____   Q2 would use (lesson, how): ____   Q3 syllabus words: ____
Q4 problems found (page, what): ____   Q5 send / embed / lock: ____   Q6 obstacles: ____
Would assign it: yes / maybe / no   Why: ____   Offered to review physics: yes / no
```

## (d) Physics review list

The reviewer should be a named teacher or lecturer who did not write the text. Give them
[REVIEW_PACKET.md](REVIEW_PACKET.md) and the cover note [REVIEW_COVER_NOTE.md](REVIEW_COVER_NOTE.md) (all five labs): it contains every item below, generated from the source, so it can be read
without running the app. Tick items here as they are reviewed; paths are from the repository root.
The reviewer's name and date go in the `reviewer` and `lastReviewed` lines of each theory page's frontmatter
only after they agree, and `reviewStatus` is changed only then.

**Theory pages (two)**

- [ ] Projectile theory, all sections: `apps/site/src/content/en/theory/projectile.md` (question,
      assumptions, derivation steps 1 to 8, worked example, common misconceptions, references)
- [ ] Pendulum theory, all sections: `apps/site/src/content/en/theory/pendulum.md` (question, assumptions,
      derivation steps 1 to 7 including the damped solution, worked example, the small-angle table, common
      misconceptions, references). Two misconception answers (forces at the lowest point and at the end of a
      swing) are standard physics that the validation notes do not derive: check them first.
- [ ] Syllabus tags (placeholders, no real codes): `apps/site/src/content/syllabus.ts`
- [ ] References marked "verify" in both pages' frontmatter

**Prediction questions, answers and explanations (eight)**

Prompts (setups, answers computed from the engine): `apps/site/src/experiments/projectile/prediction/prompts.ts`
and `apps/site/src/experiments/pendulum/prediction/prompts.ts`. Text: `apps/site/src/lib/i18n/prediction.ts`
and `apps/site/src/lib/i18n/pendulum-prediction.ts`.

- [ ] Projectile: `double-speed`, `best-angle`, `heavier-ball` (conceptual answer), `range-guess` (tolerance)
- [ ] Pendulum: `four-times-longer`, `heavier-bob` (conceptual answer), `bigger-swing`, `how-much-longer` (tolerance)

**Challenges (three), with their goals and result messages**

Data and checks: `apps/site/src/experiments/projectile/challenges/definitions.ts`. Text:
`apps/site/src/lib/i18n/challenges.ts`.

- [ ] `target-40`   - [ ] `cliff-angle`   - [ ] `gentle-height`

**Measure mode: task wording, instrument limits, the reveal and the explanation of the error**

- [ ] Projectile: `apps/site/src/lib/i18n/measure.ts`
- [ ] Pendulum: `apps/site/src/lib/i18n/pendulum-measure.ts` (including "why a large swing gives a low g" and the
      reveal text)

**Results and labels in the labs (every sentence a student reads)**

- [ ] Projectile: `apps/site/src/lib/i18n/en.ts`, shared `apps/site/src/lib/i18n/common.ts`
- [ ] Pendulum: `apps/site/src/lib/i18n/pendulum.ts`

**Physics notes the numbers rest on** (derivations, tolerances; read when a number looks wrong)

- [ ] `docs/validation/projectile.md`   - [ ] `docs/validation/pendulum.md`   - [ ] `docs/validation/measurement.md`

Record:

```
Reviewer: ____ (role, institution)   Date: ____   Packet version (commit): ____
Items reviewed: ____   Errors found (file, item, what, suggested fix): ____
Items not reviewed: ____   Agrees to be named as reviewer: yes / no
```

## After the pilot

Send back: the phone record, the five student blocks, the teacher blocks and the reviewer's list. Those, not
new features, decide what changes next.
