# Pilot checklist and note templates

Written for the owner. Four things to do before the classroom pilot. Copy the note blocks into your own
file; send them back to the project with the other results. **Nothing in the app records any of this**: no
student names, no scores, no analytics. Write notes by hand, and do not write down a student's name; use
S1 to S5.

Links: replace `$URL` with the deployed address. A test address from the host is enough: no domain is needed
([DEPLOY.md](DEPLOY.md) section 2). Do the deployment checks there (sections 4, 6 and 7) first.

The site has six labs. The phone test and the physics review cover all six. The student task uses the pendulum,
so that the five students can be compared with each other; the circuit lab is a second task if there is time.

Order: phone test first (it can stop the pilot), then the physics review of the pendulum, then students and
teachers. The review can start today, because it needs no deployed site.

Before the student sessions, get the permission the school requires, and a parent's where that is the rule. Take no
photographs or recordings.

## (a) Real-phone test (one low-end Android phone, about 45 minutes)

**First, online:**

1. Note the phone: make, model, Android version, browser and version, free storage, and whether Data Saver or
   Lite mode is on.
2. On Wi-Fi, open `$URL/lab/pendulum/`. Start a stopwatch when you press enter; stop it when the first question
   appears. Note the time, then stay on the page for about 30 seconds while the site saves itself. To repeat on mobile data, clear the site's data first, or the saved copy is timed.
3. Open `$URL/lab/waves/`, `$URL/lab/ripple/` and `$URL/lab/circuit/`, and stay on each for about 15 seconds.
   These three are saved only when they are first opened. Step 2 saved the rest.
4. Browser menu: "Install" or "Add to Home screen" (note whether it is offered).

**Then in airplane mode:**

5. Open each lab and its theory page: `$URL/lab/<name>/` and `$URL/theory/<name>/`, for `projectile`, `pendulum`,
   `spring-mass`, `waves`, `ripple` and `circuit`. Note any that show "You are offline".
6. In each lab, answer one prediction question (use "Start a prediction" if none is open) and change two values.
   Play and scrub where there is a time bar; the circuit lab has none.
7. In each lab, open `$URL/lab/<name>/?mode=measure`, take readings at three or more different settings, and press
   "Fit a line". Check that the "Reveal" button cannot be used until you have a fit.

**Speed and layout:**

8. Longest pendulum run: open
   `$URL/lab/pendulum/?debug=1&mode=advanced&lengthM=3&gravityMps2=1&amplitudeDeg=90&periods=20`. Note the
   compute time in the line under the results, and whether the page stays responsive.
9. Ripple tank, the heaviest drawing: open `$URL/lab/ripple/?debug=1&mode=ripples`, play it, then change the
   wavelength. Note the line "Field ... ms, frame ... ms", and whether the water moves smoothly.
10. Watch a 10-second playback in the projectile, pendulum, spring and waves labs. Smooth, or jerky?
11. Rotate the phone. Zoom the browser to 200%. Note anything that overflows or hides a button.
12. Try a locked link: `$URL/lab/pendulum/?mode=free&lengthM=2&lock=lengthM` (the length must be read-only).

Record:

```
Phone: ______  Android: ___  Browser: ______  Storage free: ___
First load, Wi-Fi: ___ s   Mobile data: ___ s   Install offered: yes / no

Offline (y / n)   opens   theory   question   Measure + fit   playback smooth
  projectile      ___     ___      ___        ___             ___
  pendulum        ___     ___      ___        ___             ___
  spring-mass     ___     ___      ___        ___             ___
  waves           ___     ___      ___        ___             ___
  ripple          ___     ___      ___        ___             ___
  circuit         ___     ___      ___        ___             (none)

Longest pendulum run: ___ ms   Page stayed responsive: yes / no
Ripple tank: field ___ ms, frame ___ ms
Layout problems (lab; portrait, landscape, 200%): ____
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

**Second task, only if a student has 10 minutes left** (circuit, `$URL/lab/circuit/?mode=measure`): "Find the
resistance of the hidden resistor." Same rules. Use the same record block, and write "circuit" on it. Note whether
they saw that the slope is 1/R, not R: the graph has I on the vertical axis.

What to look for: where the first minute went; whether the Instrument, Data and Graph steps were found
without help; whether "T² against L" and "slope" were understood; whether the reveal text ("the error bar is
precise but the model is wrong") made sense to them.

## (c) Teacher conversation (2 or 3 teachers, 20 minutes each)

Show them the link and the projector view (`$URL/lab/projectile/?mode=free&view=projector`). Let them click.
Then let them pick any other lab from the home page. The projector view, embeds and locked links exist only for the
projectile and pendulum labs; if a teacher wants them elsewhere, write down which lab.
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
[REVIEW_PACKET.md](REVIEW_PACKET.md) and the cover note [REVIEW_COVER_NOTE.md](REVIEW_COVER_NOTE.md). The packet
contains the text of every item below, generated from the source, so it can be read without running the app. The
cover note says what to look hardest at in each lab. It is a lot of reading, and one lab reviewed properly is worth
more than six skimmed: agree the order first, with the pendulum at the front because the students use it.

Tick items here as they are reviewed. The reviewer's name and date go in the `reviewer` and `lastReviewed` lines of
each theory page's frontmatter only after they agree, and `reviewStatus` is changed only then.

**Theory pages and prediction questions.** Pages are `apps/site/src/content/en/theory/<name>.md`. Questions are
`apps/site/src/experiments/<name>/prediction/prompts.ts`, with their text in `apps/site/src/lib/i18n/`.

| Lab | Theory page | Four questions |
|---|---|---|
| `projectile` | [ ] | [ ] `double-speed`, `best-angle`, `heavier-ball` (conceptual), `range-guess` (tolerance) |
| `pendulum` | [ ] | [ ] `four-times-longer`, `heavier-bob` (conceptual), `bigger-swing`, `how-much-longer` (tolerance) |
| `spring-mass` | [ ] | [ ] `four-times-mass`, `bigger-stretch`, `stiffer-spring`, `damping` |
| `waves` | [ ] | [ ] `double-tension`, `heavier-string`, `faster-shaking`, `longer-string` |
| `ripple` | [ ] | [ ] `longer-wavelength`, `wider-sources`, `opposite-phase`, `chosen-point` |
| `circuit` | [ ] | [ ] `doubled-voltage`, `second-in-series`, `second-in-parallel`, `series-power` |

- [ ] Pendulum: two misconception answers (forces at the lowest point and at the end of a swing) are standard
      physics that the validation notes do not derive. Check them first.
- [ ] Syllabus tags (placeholders, no real codes): `apps/site/src/content/syllabus.ts`
- [ ] References marked "verify" in the pages' frontmatter

**Challenges (projectile only), with their goals and result messages**

Data and checks: `apps/site/src/experiments/projectile/challenges/definitions.ts`. Text:
`apps/site/src/lib/i18n/challenges.ts`.

- [ ] `target-40`   - [ ] `cliff-angle`   - [ ] `gentle-height`

**Measure mode and lab text.** For Measure: the task wording, the instrument limits, the reveal and the explanation
of the error. For the lab: every result and label. Files are in `apps/site/src/lib/i18n/`; the labs share `common.ts`.

| Lab | The student finds | Measure text | Lab text |
|---|---|---|---|
| Projectile | g, or the launch speed (two tasks) | [ ] `measure.ts` | [ ] `en.ts` |
| Pendulum | g, and why a large swing gives a low value | [ ] `pendulum-measure.ts` | [ ] `pendulum.ts` |
| Spring-mass | k | [ ] `spring-mass-measure.ts` | [ ] `spring-mass.ts` |
| Waves | mass per metre | [ ] `waves-measure.ts` | [ ] `waves.ts` |
| Ripple tank | wavelength | [ ] `ripple-measure.ts` | [ ] `ripple.ts` |
| Circuit | resistance | [ ] `circuit-measure.ts` | [ ] `circuit.ts` |

**Physics notes the numbers rest on** (derivations, tolerances; read when a number looks wrong)

In `docs/validation/`:

- [ ] `projectile.md`   - [ ] `pendulum.md`   - [ ] `spring-mass.md`   - [ ] `waves.md`   - [ ] `ripple.md`
- [ ] `circuit.md`   - [ ] `measurement.md`

Record:

```
Reviewer: ____ (role, institution)   Date: ____   Packet version (commit): ____
Items reviewed: ____   Errors found (file, item, what, suggested fix): ____
Items not reviewed: ____   Agrees to be named as reviewer: yes / no
```

## After the pilot

Send back: the phone record, the five student blocks, the teacher blocks and the reviewer's list. Those, not
new features, decide what changes next.
