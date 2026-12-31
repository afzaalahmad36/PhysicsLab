# Review packet

**Generated file: do not edit.** Regenerate with `pnpm review-packet` (script: `apps/site/scripts/review-packet-build.ts`). A test fails if this file is out of date.

Status: **not independently reviewed.** Nothing here has had a physics review.

This packet lets a physics reader review everything a student reads, without running the app. Each section names its source file. Placeholders such as `{n}` in the text tables are filled in by the program; the prediction and theory sections show the filled-in numbers.

## Contents

1. Prediction questions, with answers and explanations (all five labs)
2. Challenges (projectile lab)
3. Every message of the labs and pages, by source file
4. Theory pages (all five)

## 1. Prediction questions

### Projectile lab

#### Question 1 (`double-speed`)

Source: `apps/site/src/experiments/projectile/prediction/prompts.ts`. Starting setup the student watches: speedMps = 30, angleDeg = 45, gravityMps2 = 9.81, heightM = 0.
Drawn for comparison (dashed): speedMps = 15, angleDeg = 45, gravityMps2 = 9.81, heightM = 0.

**Question:** A ball is launched from level ground at 45°. If you double the launch speed from 15 m/s to 30 m/s, what happens to the range?

- It stays the same (`x1`)
- It becomes 2 times as long (`x2`)
- It becomes 3 times as long (`x3`)
- **Correct:** It becomes 4 times as long (`x4`)

Answer: computed from the engine.

**What the run showed (evidence lines):**

- Range went from 22.9 m (dashed line) to 91.7 m.

**Explanation:** On level ground the range is u² sin 2θ / g. It grows with the square of the speed, so double the speed gives four times the range.

#### Question 2 (`best-angle`)

Source: `apps/site/src/experiments/projectile/prediction/prompts.ts`. Starting setup the student watches: speedMps = 25, angleDeg = 45, gravityMps2 = 9.81, heightM = 0.
Drawn for comparison (dashed): speedMps = 25, angleDeg = 30, gravityMps2 = 9.81, heightM = 0; speedMps = 25, angleDeg = 60, gravityMps2 = 9.81, heightM = 0.

**Question:** A ball is launched from level ground at 25 m/s. Which launch angle gives the longest range?

- 30° (`30`)
- **Correct:** 45° (`45`)
- 60° (`60`)
- 90° (`90`)

Answer: computed from the engine.

**What the run showed (evidence lines):**

- Range at 30°: 55.2 m.
- Range at 45°: 63.7 m.
- Range at 60°: 55.2 m.
- Range at 90°: 0.0 m.

**Explanation:** On level ground the range is u² sin 2θ / g. It is largest when sin 2θ = 1, at 45°. The dashed lines show 30° and 60°. This is true only without air resistance.

#### Question 3 (`heavier-ball`)

Source: `apps/site/src/experiments/projectile/prediction/prompts.ts`. Starting setup the student watches: speedMps = 25, angleDeg = 45, gravityMps2 = 9.81, heightM = 0.

**Question:** In this model there is no air resistance. Two balls are launched in the same way. Does the heavier ball land farther?

- Yes, the heavier ball lands farther (`farther`)
- **Correct:** No, both land at the same place (`same`)
- No, the heavier ball lands shorter (`shorter`)

Answer: follows from the model's assumptions; it is **not computed** from the engine.

**What the run showed (evidence lines):**

- The lab has no mass setting: the path does not depend on mass.

**Explanation:** Without air resistance the only force is gravity, mg. The acceleration is mg / m = g, so the mass cancels out. With air resistance it is different: the size, shape and density of the ball then matter.

#### Question 4 (`range-guess`)

Source: `apps/site/src/experiments/projectile/prediction/prompts.ts`. Starting setup the student watches: speedMps = 30, angleDeg = 40, gravityMps2 = 9.81, heightM = 0.

**Question:** A ball is launched from level ground at 30 m/s and 40°. How far away does it land?

Numeric answer. Correct value (computed from the engine): **90.35**, accepted within 5 (metres).

**What the run showed (evidence lines):**

- The ball landed 90.3 m away.

**Explanation:** On level ground the range is u² sin 2θ / g: here 30² × sin 80° / 9.81.

### Pendulum lab

#### Question 1 (`four-times-longer`)

Source: `apps/site/src/experiments/pendulum/prediction/prompts.ts`. Starting setup the student watches: lengthM = 2, amplitudeDeg = 5, gravityMps2 = 9.81, dampingPerS = 0, periods = 2, dtMs = 1.

**Question:** A pendulum 0.5 m long swings through a small angle. If you make it 4 times longer (2 m), what happens to its period?

- It halves (`half`)
- It stays the same (`same`)
- **Correct:** It doubles (`double`)
- It becomes 4 times as long (`four`)

Answer: computed from the engine.

**What the run showed (evidence lines):**

- Period at 0.5 m: 1.419 s. Period at 2 m: 2.838 s.

**Explanation:** The period of a small swing is 2π√(L/g). It grows with the square root of the length, so 4 times the length gives twice the period.

#### Question 2 (`heavier-bob`)

Source: `apps/site/src/experiments/pendulum/prediction/prompts.ts`. Starting setup the student watches: lengthM = 1, amplitudeDeg = 30, gravityMps2 = 9.81, dampingPerS = 0, periods = 2, dtMs = 1.

**Question:** There is no air resistance. You hang a heavier bob on the same rod and release it from the same angle. What happens to the period?

- It is longer (`longer`)
- **Correct:** It is the same (`same`)
- It is shorter (`shorter`)

Answer: follows from the model's assumptions; it is **not computed** from the engine.

**What the run showed (evidence lines):**

- The lab has no mass setting: mass is not in the equation of motion.

**Explanation:** The force that pulls the bob back and the inertia that resists it are both proportional to the mass, so the mass cancels. With air resistance it is different: the same drag slows a heavy bob less, so its swing dies away more slowly.

#### Question 3 (`bigger-swing`)

Source: `apps/site/src/experiments/pendulum/prediction/prompts.ts`. Starting setup the student watches: lengthM = 1, amplitudeDeg = 60, gravityMps2 = 9.81, dampingPerS = 0, periods = 2, dtMs = 1.

**Question:** A pendulum is released from 60° instead of a small angle. Does each swing take longer?

- **Correct:** Yes, slightly longer (`slightly`)
- No, exactly the same (`same`)
- Yes, about twice as long (`twice`)
- No, it takes less time (`shorter`)

Answer: computed from the engine.

**What the run showed (evidence lines):**

- Small-angle formula: 2.006 s. Exact period at 60°: 2.153 s, which is 7.3% longer.

**Explanation:** The force pulling the bob back is proportional to sin θ. The small-angle formula uses θ instead, which is larger, so it expects a stronger pull and a quicker swing. Watch the two pendulums drift apart.

#### Question 4 (`how-much-longer`)

Source: `apps/site/src/experiments/pendulum/prediction/prompts.ts`. Starting setup the student watches: lengthM = 1, amplitudeDeg = 60, gravityMps2 = 9.81, dampingPerS = 0, periods = 2, dtMs = 1.

**Question:** Roughly how much longer is the period when released from 60° than from 5°? Give your answer in percent.

Numeric answer. Correct value (computed from the engine): **7.27**, accepted within 1 (percentage points).

**What the run showed (evidence lines):**

- Period from 5°: 2.007 s. Period from 60°: 2.153 s.

**Explanation:** A few percent: small enough to miss by eye in one swing, large enough to make g come out about 13% low if you use the small-angle formula at 60°.

### Spring-mass lab

#### Question 1 (`four-times-mass`)

Source: `apps/site/src/experiments/spring-mass/prediction/prompts.ts`. Starting setup the student watches: massKg = 2, stiffnessNPerM = 20, amplitudeM = 0.2, dampingKgPerS = 0, periods = 2, dtMs = 1.

**Question:** A 0.5 kg mass oscillates on a spring with no damping. You replace it with a 2 kg mass, 4 times as much. What happens to the period?

- It halves (`half`)
- It stays the same (`same`)
- **Correct:** It doubles (`double`)
- It becomes 4 times as long (`four`)

Answer: computed from the engine.

**What the run showed (evidence lines):**

- Period with 0.5 kg: 0.993 s. With 2 kg: 1.987 s.

**Explanation:** The period is 2π√(m/k). It grows with the square root of the mass, so 4 times the mass gives twice the period.

#### Question 2 (`bigger-stretch`)

Source: `apps/site/src/experiments/spring-mass/prediction/prompts.ts`. Starting setup the student watches: massKg = 0.5, stiffnessNPerM = 20, amplitudeM = 0.4, dampingKgPerS = 0, periods = 2, dtMs = 1.

**Question:** You release the same mass after stretching the spring 0.4 m instead of 0.1 m. What happens to the period?

- It is longer (`longer`)
- **Correct:** It is the same (`same`)
- It is shorter (`shorter`)

Answer: computed from the engine.

**What the run showed (evidence lines):**

- Timed in the simulation: released from 0.1 m, 0.993 s. From 0.4 m, 0.993 s.

**Explanation:** A bigger stretch gives a bigger pull, so the mass moves faster by just enough to cover the longer distance in the same time. This holds for a spring that obeys Hooke’s law. A pendulum is different: its period grows a little with a bigger swing.

#### Question 3 (`stiffer-spring`)

Source: `apps/site/src/experiments/spring-mass/prediction/prompts.ts`. Starting setup the student watches: massKg = 0.5, stiffnessNPerM = 80, amplitudeM = 0.2, dampingKgPerS = 0, periods = 2, dtMs = 1.

**Question:** You replace a spring of stiffness 20 N/m with a stiffer one of 80 N/m and keep the same mass. What happens to the period?

- It is longer (`longer`)
- It is the same (`same`)
- **Correct:** It is shorter (`shorter`)

Answer: computed from the engine.

**What the run showed (evidence lines):**

- Period at 20 N/m: 0.993 s. At 80 N/m: 0.497 s.

**Explanation:** A stiffer spring pulls harder at the same stretch, so the mass is turned round sooner. The period is 2π√(m/k), with the stiffness underneath.

#### Question 4 (`damping`)

Source: `apps/site/src/experiments/spring-mass/prediction/prompts.ts`. Starting setup the student watches: massKg = 0.5, stiffnessNPerM = 20, amplitudeM = 0.2, dampingKgPerS = 1, periods = 2, dtMs = 1.

**Question:** A little damping (1 kg/s) is added, so that the oscillation slowly dies away. What happens to the period?

- It is shorter (`shorter`)
- It is the same (`same`)
- **Correct:** It is slightly longer (`slightly`)
- It is about twice as long (`twice`)

Answer: computed from the engine.

**What the run showed (evidence lines):**

- Period without damping: 0.993 s. With damping: 1.006 s, which is 1.3% longer.

**Explanation:** The damping force opposes the motion, so each swing takes a little longer. For light damping the effect on the period is small, even though the swing visibly shrinks. With heavy damping the mass does not oscillate at all.

### Waves lab

#### Question 1 (`double-tension`)

Source: `apps/site/src/experiments/waves/prediction/prompts.ts`. Starting setup the student watches: tensionN = 20, linearDensityKgPerM = 0.4, amplitudeM = 0.1, frequencyHz = 1, lengthM = 5, harmonic = 2, probeM = 1.

**Question:** A wave travels along a string under a tension of 10 N. The tension is doubled, to 20 N, and nothing else changes. What happens to the speed of the wave?

- It stays the same (`same`)
- **Correct:** It rises by a factor of about 1.4 (`root`)
- It doubles (`double`)
- It becomes 4 times as great (`four`)

Answer: computed from the engine.

**What the run showed (evidence lines):**

- Speed at 10 N: 5.00 m/s. At 20 N: 7.07 m/s.

**Explanation:** The wave speed is √(T/μ). It grows with the square root of the tension, so doubling the tension multiplies the speed by √2, about 1.4. It takes four times the tension to double the speed.

#### Question 2 (`heavier-string`)

Source: `apps/site/src/experiments/waves/prediction/prompts.ts`. Starting setup the student watches: tensionN = 10, linearDensityKgPerM = 1.6, amplitudeM = 0.1, frequencyHz = 1, lengthM = 5, harmonic = 2, probeM = 1.

**Question:** A wave travels along a string of mass 0.4 kg per metre. It is replaced by a string of mass 1.6 kg per metre, 4 times as heavy, under the same tension. What happens to the speed?

- **Correct:** It halves (`half`)
- It falls to a quarter (`quarter`)
- It stays the same (`same`)
- It doubles (`double`)

Answer: computed from the engine.

**What the run showed (evidence lines):**

- Speed with 0.4 kg/m: 5.00 m/s. With 1.6 kg/m: 2.50 m/s.

**Explanation:** The wave speed is √(T/μ), with the mass per metre underneath. Four times the mass per metre divides the speed by √4, which is 2.

#### Question 3 (`faster-shaking`)

Source: `apps/site/src/experiments/waves/prediction/prompts.ts`. Starting setup the student watches: tensionN = 10, linearDensityKgPerM = 0.4, amplitudeM = 0.1, frequencyHz = 2, lengthM = 5, harmonic = 2, probeM = 1.

**Question:** The end of a string is shaken 1 time per second. It is then shaken 2 times per second, with the same string and tension. What happens to the speed of the wave?

- **Correct:** It stays the same (`same`)
- It doubles (`double`)
- It halves (`half`)

Answer: computed from the engine.

**What the run showed (evidence lines):**

- At 1 Hz: speed 5.00 m/s, wavelength 5.00 m. At 2 Hz: speed 5.00 m/s, wavelength 2.50 m.

**Explanation:** The speed depends on the string only: √(T/μ). Shaking faster does not make the wave travel faster. It packs more waves into the same length, so the wavelength v/f becomes half as long.

#### Question 4 (`longer-string`)

Source: `apps/site/src/experiments/waves/prediction/prompts.ts`. Starting setup the student watches: tensionN = 10, linearDensityKgPerM = 0.4, amplitudeM = 0.1, frequencyHz = 1, lengthM = 5, harmonic = 1, probeM = 1.

**Question:** A string 2.5 m long is fixed at both ends and rings at its lowest frequency. It is replaced by one 5 m long, with the same tension and mass per metre. What happens to the lowest frequency?

- **Correct:** It halves (`half`)
- It stays the same (`same`)
- It doubles (`double`)

Answer: computed from the engine.

**What the run showed (evidence lines):**

- Lowest frequency with 2.5 m: 1.00 Hz. With 5 m: 0.50 Hz.

**Explanation:** In the lowest mode one half wavelength fits on the string, so the wavelength is 2L and the frequency is v/2L. Twice the length gives half the frequency.

### Ripple tank

#### Question 1 (`longer-wavelength`)

Source: `apps/site/src/experiments/ripple/prediction/prompts.ts`. Starting setup the student watches: separationCm = 10, wavelengthCm = 4, frequencyHz = 1, phaseDeg = 0, probeXCm = 5, probeYCm = 15.

**Question:** Two sources 10 cm apart make waves of wavelength 2 cm. The wavelength is doubled, to 4 cm. What happens to the number of nodal lines?

- There are more (`more`)
- **Correct:** There are fewer (`fewer`)
- It stays the same (`same`)

Answer: computed from the engine.

**What the run showed (evidence lines):**

- Wavelength 2 cm: 10 nodal lines. Wavelength 4 cm: 4.

**Explanation:** A nodal line is where the path difference is half a wavelength, one and a half, and so on. The path difference can never exceed the distance between the sources, so with longer waves fewer of those values fit.

#### Question 2 (`wider-sources`)

Source: `apps/site/src/experiments/ripple/prediction/prompts.ts`. Starting setup the student watches: separationCm = 20, wavelengthCm = 2, frequencyHz = 1, phaseDeg = 0, probeXCm = 5, probeYCm = 15.

**Question:** Waves of wavelength 2 cm come from two sources 10 cm apart. The sources are moved to 20 cm apart. What happens to the number of nodal lines?

- **Correct:** There are more (`more`)
- There are fewer (`fewer`)
- It stays the same (`same`)

Answer: computed from the engine.

**What the run showed (evidence lines):**

- Sources 10 cm apart: 10 nodal lines. 20 cm apart: 20.

**Explanation:** The largest possible path difference is the distance between the sources. Moving them apart lets more half wavelengths fit below it, so there are more lines, closer together.

#### Question 3 (`opposite-phase`)

Source: `apps/site/src/experiments/ripple/prediction/prompts.ts`. Starting setup the student watches: separationCm = 10, wavelengthCm = 2, frequencyHz = 1, phaseDeg = 180, probeXCm = 0, probeYCm = 15.

**Question:** The two sources are now made to vibrate opposite to each other: one is up when the other is down. What does the water do on the middle line, the same distance from both?

- It moves as much as it can there (`maximum`)
- **Correct:** It hardly moves (`minimum`)
- Something in between (`between`)

Answer: computed from the engine.

**What the run showed (evidence lines):**

- On the middle line the two waves arrive 0.50 of a cycle out of step.

**Explanation:** Both waves travel the same distance to the middle line, so they arrive as they left: opposite. A crest of one meets a trough of the other and they nearly cancel.

#### Question 4 (`chosen-point`)

Source: `apps/site/src/experiments/ripple/prediction/prompts.ts`. Starting setup the student watches: separationCm = 10, wavelengthCm = 2, frequencyHz = 1, phaseDeg = 0, probeXCm = 5, probeYCm = 7.5.

**Question:** A point is 12.5 cm from source 1 and 7.5 cm from source 2. The sources vibrate in step, with wavelength 2 cm. What does the water do there?

- It moves strongly: the waves arrive in step (`maximum`)
- **Correct:** It hardly moves: the waves arrive opposite (`minimum`)
- Something in between (`between`)

Answer: computed from the engine.

**What the run showed (evidence lines):**

- The path difference is 5.0 cm, which is 2.5 wavelengths.

**Explanation:** A path difference of a whole number of wavelengths puts the waves in step. A whole number and a half puts them opposite. It is not perfectly still, because the nearer source's wave is a little higher.

### Circuit lab

#### Question 1 (`doubled-voltage`)

Source: `apps/site/src/experiments/circuit/prediction/prompts.ts`. Starting setup the student watches: sourceVoltageV = 12, resistor1Ohm = 20, resistor2Ohm = 30.

**Question:** A 6 V source drives a current through one resistor of 20 Ω. The source is changed to 12 V. What happens to the current?

- **Correct:** It doubles (`double`)
- It becomes four times as big (`four`)
- It stays the same (`same`)

Answer: computed from the engine.

**What the run showed (evidence lines):**

- At 6 V the current is 0.300 A. At 12 V it is 0.600 A.

**Explanation:** For a resistor that obeys Ohm’s law, I = V/R. The resistance stays the same, so the current is proportional to the voltage: twice the voltage, twice the current. Four times as big would be the power, which goes as V².

#### Question 2 (`second-in-series`)

Source: `apps/site/src/experiments/circuit/prediction/prompts.ts`. Starting setup the student watches: sourceVoltageV = 6, resistor1Ohm = 20, resistor2Ohm = 30.

**Question:** One resistor of 20 Ω is joined to a 6 V source. A second resistor of 30 Ω is added in series with it. What happens to the current from the source?

- It gets larger (`larger`)
- **Correct:** It gets smaller (`smaller`)
- It stays the same (`same`)

Answer: computed from the engine.

**What the run showed (evidence lines):**

- One resistor: 0.300 A. Both in series, 50.0 Ω in all: 0.120 A.

**Explanation:** Resistors in series add: the total resistance is R₁ + R₂, larger than before. The source’s voltage is the same, so by I = V/R the current is smaller. The extra resistor makes it harder for charge to get round the loop.

#### Question 3 (`second-in-parallel`)

Source: `apps/site/src/experiments/circuit/prediction/prompts.ts`. Starting setup the student watches: sourceVoltageV = 6, resistor1Ohm = 20, resistor2Ohm = 30.

**Question:** One resistor of 20 Ω is joined to a 6 V source. A second resistor of 30 Ω is added beside it, in parallel. How does the total resistance of the two compare with the resistors?

- **Correct:** It is less than either resistor (`less`)
- It is between the two resistors (`between`)
- It is the two added together (`sum`)

Answer: computed from the engine.

**What the run showed (evidence lines):**

- 20 Ω and 30 Ω in parallel have a total resistance of 12.0 Ω. Added together they would be 50.0 Ω.

**Explanation:** A second path gives the charge more ways to get round, so the source can push more current: the total resistance goes down. In parallel 1/R = 1/R₁ + 1/R₂, and that is always less than the smaller resistor.

#### Question 4 (`series-power`)

Source: `apps/site/src/experiments/circuit/prediction/prompts.ts`. Starting setup the student watches: sourceVoltageV = 6, resistor1Ohm = 20, resistor2Ohm = 30.

**Question:** Two resistors, 20 Ω and 30 Ω, are in series across a 6 V source. Which one turns more electrical energy into heat each second?

- The {r1} Ω resistor (`first`)
- **Correct:** The {r2} Ω resistor (`second`)
- Both the same (`equal`)

Answer: computed from the engine.

**What the run showed (evidence lines):**

- The current is 0.120 A through both. The 20 Ω resistor uses 0.288 W; the 30 Ω resistor uses 0.432 W.

**Explanation:** In series the same current passes through both, and the power in a resistor is P = I²R. With the same I, the larger resistance has the larger power. In parallel it would be the other way round, because the voltage is the same and P = V²/R.

## 2. Challenges (projectile lab)

#### Hit the target (`target-40`)

- Goal: Land the ball 40 m away, within 1 m.
- Starts at: speedMps = 15, angleDeg = 45, gravityMps2 = 9.81, heightM = 0. The student may change: speedMps 10 to 30; angleDeg 5 to 85.
- Other messages for this challenge are in the challenge table above (keys beginning with the same word).

#### Farthest from a cliff (`cliff-angle`)

- Goal: From a 10 m cliff at 25 m/s, find the angle that gives the longest range, within 2°.
- Starts at: speedMps = 25, angleDeg = 20, gravityMps2 = 9.81, heightM = 10. The student may change: angleDeg 0 to 90.
- Other messages for this challenge are in the challenge table above (keys beginning with the same word).

#### Reach the height gently (`gentle-height`)

- Goal: Reach a maximum height of 20 m (within 0.5 m) using as little speed as you can: within 0.5 m/s of the least possible.
- Starts at: speedMps = 10, angleDeg = 45, gravityMps2 = 9.81, heightM = 0. The student may change: speedMps 1 to 40; angleDeg 5 to 90.
- Other messages for this challenge are in the challenge table above (keys beginning with the same word).

## 3. Every message, by source file

Keys are the names the program uses. `{name}` marks a number or word the program fills in.

### All labs: shared text

Source: `apps/site/src/lib/i18n/common.ts`. Mode names, playback, tabs, projector, locks.

| Key | Text |
|---|---|
| `app.title` | PhysicsLab |
| `nav.theory` | Read the theory |
| `lab.loading` | Loading the lab… |
| `lab.versionWarning` | This link was made for a different version of the experiment. Check the values. |
| `lab.lockedByTeacher` | Set by your teacher |
| `projector.enter` | Projector view |
| `projector.exit` | Exit projector view |
| `mode.legend` | Mode |
| `mode.guided` | Guided |
| `mode.free` | Free |
| `section.scene` | Scene |
| `section.controls` | Controls |
| `section.graphs` | Graphs |
| `tabs.label` | Lab panels |
| `tabs.controls` | Controls |
| `tabs.graph` | Graph |
| `tabs.data` | Data |
| `playback.play` | Play |
| `playback.pause` | Pause |
| `playback.reset` | Reset |
| `playback.launch` | Launch |
| `playback.speed` | Playback |
| `playback.rate` | {rate}× |
| `playback.timeline` | Time |
| `graph.axis.time` | t (s) |
| `graph.tableToggle` | View as table |
| `graph.tableToggleFor` | View as table: {graph} |
| `graph.graphToggle` | View as graph |
| `graph.graphToggleFor` | View as graph: {graph} |
| `unit.metres` | {value} m |
| `unit.seconds` | {value} s |

### Projectile lab

Source: `apps/site/src/lib/i18n/en.ts`. Controls, results, graphs, data tables.

| Key | Text |
|---|---|
| `projectile.title` | Projectile motion |
| `lab.fixedValues` | Gravity {gravityMps2} m/s², launch height {heightM} m. |
| `lab.compare` | Show the previous run as a dashed line |
| `mode.measure` | Measure |
| `param.speedMps` | Speed (m/s) |
| `param.angleDeg` | Angle (degrees) |
| `param.gravityMps2` | Gravity (m/s²) |
| `param.heightM` | Launch height (m) |
| `playback.state` | t = {timeS} s, x = {xM} m, y = {yM} m |
| `scene.label` | Projectile path. Range {rangeM} m, flight time {flightTimeS} s. |
| `scene.velocity` | v = {speedMps} m/s |
| `scene.aiming` | Not launched yet. |
| `lab.challenges` | Challenges |
| `lab.aiming` | Launch to see the results. |
| `results.range` | Range |
| `results.flightTime` | Flight time |
| `results.maxHeight` | Max height |
| `results.summary` | Range: {rangeM} m, flight time {flightTimeS} s, maximum height {maxHeightM} m, impact speed {impactSpeedMps} m/s at {impactAngleDeg}° below the horizontal. |
| `graph.yx` | Path (y against x) |
| `graph.xt` | Distance against time |
| `graph.yt` | Height against time |
| `graph.vt` | Velocity against time |
| `graph.axis.x` | x (m) |
| `graph.axis.y` | y (m) |
| `graph.axis.velocity` | velocity (m/s) |
| `graph.series.x` | x (m) |
| `graph.series.y` | y (m) |
| `graph.series.speed` | speed (m/s) |
| `graph.series.vx` | vx (m/s) |
| `graph.series.vy` | vy (m/s) |

### Pendulum lab

Source: `apps/site/src/lib/i18n/pendulum.ts`. Controls, results, graphs, data tables.

| Key | Text |
|---|---|
| `pendulum.title` | Simple pendulum |
| `mode.advanced` | Advanced |
| `mode.measure` | Measure |
| `param.lengthM` | Length (m) |
| `param.amplitudeDeg` | Amplitude (degrees) |
| `param.gravityMps2` | Gravity (m/s²) |
| `param.dampingPerS` | Damping (per second) |
| `param.periods` | Run length (periods) |
| `param.dtMs` | Time step (ms) |
| `controls.fixed` | Gravity {gravityMps2} m/s², no damping, {periods} periods. |
| `controls.solver` | Solver |
| `controls.stepRaised` | Step used: {used} ms, raised from {chosen} ms to keep long runs fast. |
| `solver.rk4` | RK4 |
| `solver.semiImplicitEuler` | Semi-implicit Euler |
| `solver.euler` | Explicit Euler |
| `solver.analytical` | Small-angle formula |
| `series.full` | {solver} (solid) |
| `series.formulaChosen` | Chosen formula (solid) |
| `series.small` | Small angle (dashed) |
| `prediction.start` | Start a prediction |
| `graph.press` | Press Play to see the graph. |
| `prediction.locked` | Make your prediction first. The results are hidden until then. |
| `scene.label` | Pendulum of length {lengthM} m, released at {amplitudeDeg} degrees. |
| `scene.length` | L = {lengthM} m |
| `playback.state` | t = {timeS} s. Solid: θ = {thetaDeg}°. Dashed: θ = {smallDeg}°. |
| `results.exact` | Exact period |
| `results.small` | Small-angle period |
| `results.difference` | Difference |
| `unit.percent` | {value}% |
| `results.periods` | Exact period {exact} s, small-angle period {small} s: the exact period is {percent}% longer (ratio {ratio}). |
| `results.periodsUndamped` | Without damping: Exact period {exact} s, small-angle period {small} s: the exact period is {percent}% longer (ratio {ratio}). |
| `results.energy` | Energy with {solver}: {end} at the end of the run, largest change {largest}, compared with the start. |
| `results.energyDamped` | Damping removes energy, so a fall is expected. |
| `results.tiny` | less than 0.0001% |
| `results.spun` | The bob went over the top: the numerical error added enough energy to make it spin. |
| `graph.theta` | Angle against time |
| `graph.energy` | Energy against time |
| `graph.axis.theta` | θ (degrees) |
| `graph.axis.energy` | energy per unit mass (J/kg) |
| `graph.column.full` | θ, solid (degrees) |
| `graph.column.small` | θ, small angle (degrees) |
| `graph.energyNote` | The small-angle formula does not conserve this energy, so it is not drawn. |
| `graph.energyNone` | The small-angle formula does not conserve this energy, so there is no energy graph. Choose a numerical solver. |
| `debug.timing` | Compute: {total} ms (simulation and series, not drawing). {steps} steps for each pendulum, step {dtMs} ms. |

### Spring-mass lab

Source: `apps/site/src/lib/i18n/spring-mass.ts`. Controls, results, damping regimes, graphs, data tables.

| Key | Text |
|---|---|
| `springMass.title` | Mass on a spring |
| `mode.advanced` | Advanced |
| `mode.measure` | Measure |
| `prediction.start` | Start a prediction |
| `prediction.locked` | Make your prediction first. The results are hidden until then. |
| `graph.press` | Press Play to see the graph. |
| `controls.fixedDamped` | Stiffness {stiffnessNPerM} N/m, damping {dampingKgPerS} kg/s, {periods} periods. |
| `param.massKg` | Mass (kg) |
| `param.stiffnessNPerM` | Spring stiffness (N/m) |
| `param.amplitudeM` | Starting displacement (m) |
| `param.dampingKgPerS` | Damping (kg/s) |
| `param.periods` | Run length (undamped periods) |
| `param.dtMs` | Time step (ms) |
| `controls.fixed` | Stiffness {stiffnessNPerM} N/m, no damping, {periods} periods. |
| `controls.solver` | Solver |
| `controls.velocity` | Show velocity arrow |
| `controls.stepRaised` | Step used: {used} ms, raised from {chosen} ms to keep long runs fast. |
| `solver.rk4` | RK4 |
| `solver.semiImplicitEuler` | Semi-implicit Euler |
| `solver.euler` | Explicit Euler |
| `solver.analytical` | Exact formula |
| `scene.label` | A {massKg} kg block on a spring of stiffness {stiffnessNPerM} N/m, released {amplitudeM} m from equilibrium. |
| `scene.spring` | m = {massKg} kg, k = {stiffnessNPerM} N/m |
| `scene.x` | x = {xM} m |
| `playback.state` | t = {timeS} s. x = {xM} m, v = {vMps} m/s. |
| `results.period` | Period |
| `results.frequency` | Frequency |
| `results.damping` | Damping |
| `results.noOscillation` | No oscillation |
| `results.longer` | Longer than this run |
| `unit.hertz` | {value} Hz |
| `results.sentence` | Period {period}, frequency {frequency}. |
| `results.sentenceNone` | No oscillation, so there is no period. |
| `results.sentenceLonger` | The period is longer than this run. |
| `regime.undamped` | None |
| `regime.underdamped` | Underdamped |
| `regime.critical` | Critical |
| `regime.overdamped` | Overdamped |
| `explain.undamped` | No damping: the size of the oscillation does not change. |
| `explain.underdamped` | Underdamped: the mass oscillates and the oscillation shrinks. |
| `explain.critical` | Critically damped: the mass returns to equilibrium without oscillating. |
| `explain.overdamped` | Overdamped: the mass returns to equilibrium without oscillating, more slowly than at critical damping. |
| `results.energy` | Energy with {solver}: {end} at the end of the run, largest change {largest}, compared with the start. |
| `results.energyDamped` | Damping removes energy, so a fall is expected. |
| `results.tiny` | less than 0.0001% |
| `graph.x` | Displacement against time |
| `graph.v` | Velocity against time |
| `graph.energy` | Energy against time |
| `graph.axis.x` | x (m) |
| `graph.axis.v` | v (m/s) |
| `graph.axis.energy` | energy (J) |
| `series.total` | Total (solid) |
| `series.kinetic` | Kinetic (long dashes) |
| `series.potential` | Potential (short dashes) |
| `graph.column.kinetic` | kinetic (J) |
| `graph.column.potential` | potential (J) |
| `graph.column.total` | total (J) |
| `debug.timing` | Compute: {total} ms (simulation and series, not drawing). {steps} steps, step {dtMs} ms. |

### Waves lab

Source: `apps/site/src/lib/i18n/waves.ts`. Travelling and standing waves on a string: controls, results, graph, data table.

| Key | Text |
|---|---|
| `waves.title` | Waves on a string |
| `mode.travelling` | Travelling wave |
| `mode.standing` | Standing wave |
| `mode.measure` | Measure |
| `prediction.start` | Start a prediction |
| `prediction.locked` | Make your prediction first. The results are hidden until then. |
| `graph.press` | Press Play to see the graph. |
| `param.tensionN` | Tension (N) |
| `param.linearDensityKgPerM` | Mass per metre (kg/m) |
| `param.amplitudeM` | Amplitude (m) |
| `param.frequencyHz` | Frequency (Hz) |
| `param.lengthM` | String length (m) |
| `param.harmonic` | Harmonic number n |
| `param.probeM` | Graph position (m) |
| `controls.components` | Show the two travelling waves |
| `controls.fixedTravelling` | The wave moves to the right along a string {spanM} m long. |
| `controls.fixedStanding` | Both ends of the string are fixed. |
| `scene.labelTravelling` | A wave of amplitude {amplitudeM} m and wavelength {wavelengthM} m travelling to the right along a string. |
| `scene.labelStanding` | Harmonic {n} of a string {lengthM} m long, fixed at both ends, with amplitude {amplitudeM} m. |
| `scene.labelLocked` | A string at rest. Make your prediction to see the wave. |
| `scene.amplitude` | ± {amplitudeM} m |
| `scene.span` | {spanM} m of string |
| `playback.state` | t = {timeS} s. y = {yM} m at x = {probeM} m. |
| `unit.hertz` | {value} Hz |
| `unit.metresPerSecond` | {value} m/s |
| `results.speed` | Wave speed |
| `results.wavelength` | Wavelength |
| `results.frequency` | Frequency |
| `results.travelling` | Wave speed {speed}, wavelength {wavelength}, frequency {frequency}. The speed is the frequency times the wavelength. |
| `results.standing` | Harmonic {n}: frequency {frequency}, which is {n} times the fundamental {fundamental}. Wavelength {wavelength}, wave speed {speed}. {antinodes} antinodes and {nodes} nodes, the two ends included. |
| `results.steep` | The steepest slope of the string is {slope}. The formulas assume a string that is nearly flat (slope under 0.3), so treat these values with care. |
| `graph.y` | Displacement at x = {probe} m against time |
| `graph.axis.y` | y (m) |

### Ripple tank

Source: `apps/site/src/lib/i18n/ripple.ts`. Two sources: controls, results, graph, data table.

| Key | Text |
|---|---|
| `ripple.title` | Ripple tank |
| `mode.ripples` | Moving water |
| `mode.pattern` | Still pattern |
| `mode.measure` | Measure |
| `param.separationCm` | Distance between sources (cm) |
| `param.wavelengthCm` | Wavelength (cm) |
| `param.frequencyHz` | Frequency (Hz) |
| `param.phaseDeg` | Source 2 ahead by (degrees) |
| `param.probeXCm` | Probe, sideways x (cm) |
| `param.probeYCm` | Probe, forward y (cm) |
| `controls.probeHelp` | Tap the water, or drag the ring, to move the probe. |
| `prediction.start` | Start a prediction |
| `prediction.locked` | Make your prediction first. The results are hidden until then. |
| `graph.press` | Press Play to see the graph. |
| `scene.labelLocked` | Two sources in still water. The waves are shown after you answer. |
| `scene.labelRipples` | Water seen from above: circular waves from two sources {separationCm} cm apart, wavelength {wavelengthCm} cm. |
| `scene.labelPattern` | Time-averaged pattern of two sources {separationCm} cm apart, wavelength {wavelengthCm} cm, with {lines} nodal lines dashed. |
| `playback.state` | t = {timeS} s. Height {yMm} mm at x = {xCm} cm, y = {yCm} cm. |
| `unit.centimetres` | {value} cm |
| `unit.centimetresPerSecond` | {value} cm/s |
| `results.pathDifference` | Path difference |
| `results.inWavelengths` | In wavelengths |
| `results.nodalLines` | Nodal lines |
| `results.maximum` | At the probe the path difference is {difference}, which is {wavelengths} wavelengths. The two waves arrive in step, so the water moves most here (antinodal). Nodal lines in the tank: {lines}. Wave speed {speed}. |
| `results.minimum` | At the probe the path difference is {difference}, which is {wavelengths} wavelengths. The two waves arrive opposite, so the water moves least here (nodal). Nodal lines in the tank: {lines}. Wave speed {speed}. |
| `results.between` | At the probe the path difference is {difference}, which is {wavelengths} wavelengths. The two waves are partly in step, between a nodal and an antinodal line. Nodal lines in the tank: {lines}. Wave speed {speed}. |
| `results.patternNote` | Bright water moves a lot, dark water little. A nodal line is not perfectly still: the nearer source's wave is a little higher than the other. |
| `graph.y` | Water height at the probe against time |
| `graph.axis.y` | y (mm) |
| `debug.times` | Field {fieldMs} ms, frame {frameMs} ms. |

### Circuit lab

Source: `apps/site/src/lib/i18n/circuit.ts`. Ohm's law, series and parallel: controls, results, diagram, graph, data tables.

| Key | Text |
|---|---|
| `circuit.title` | Ohm's law and circuits |
| `mode.single` | One resistor |
| `mode.series` | In series |
| `mode.parallel` | In parallel |
| `mode.measure` | Measure |
| `param.sourceVoltageV` | Source voltage (V) |
| `param.resistor1Ohm` | Resistor R₁ (Ω) |
| `param.resistor2Ohm` | Resistor R₂ (Ω) |
| `controls.graphHelp` | Tap the graph to set the source voltage. |
| `unit.volts` | {value} V |
| `unit.amperes` | {value} A |
| `unit.milliamperes` | {value} mA |
| `unit.ohms` | {value} Ω |
| `unit.watts` | {value} W |
| `unit.milliwatts` | {value} mW |
| `scene.source` | {value} |
| `scene.resistor` | R{n} {value} |
| `scene.labelSingle` | Circuit diagram: a source of {voltage} joined to one resistor of {r1}. The current is {current}. |
| `scene.labelSeries` | Circuit diagram: a source of {voltage} joined to two resistors in series, {r1} and {r2}. The current is {current} through both. |
| `scene.labelParallel` | Circuit diagram: a source of {voltage} joined to two resistors in parallel, {r1} and {r2}. The currents are {i1} and {i2}. |
| `scene.lockedSingle` | Circuit diagram: a source of {voltage} joined to one resistor of {r1}. |
| `scene.lockedSeries` | Circuit diagram: a source of {voltage} joined to two resistors in series, {r1} and {r2}. |
| `scene.lockedParallel` | Circuit diagram: a source of {voltage} joined to two resistors in parallel, {r1} and {r2}. |
| `prediction.start` | Start a prediction |
| `prediction.locked` | Make your prediction first. The results are hidden until then. |
| `results.resistance` | Total resistance |
| `results.current` | Current |
| `results.power` | Power |
| `results.off` | The source is at 0 V, so no current flows and no power is used. |
| `results.single` | The source's {voltage} is across the resistor of {r1}. By Ohm's law the current is I = V/R = {current}. The resistor turns {power} of electrical energy into heat every second. |
| `results.series` | In series the same current, {current}, passes through both resistors. The total resistance is {total}, the sum of {r1} and {r2}. The source's {voltage} is shared: {v1} across R₁ and {v2} across R₂. The power is {power}. |
| `results.parallel` | In parallel both resistors have the whole {voltage}. They carry {i1} and {i2}, which add up to {current}. The total resistance is {total}, less than either resistor. The power is {power}. |
| `results.slope` | The graph is a straight line through the origin: the voltage is proportional to the current. Its slope is the total resistance, {total}. |
| `table.resistor` | Resistor |
| `table.r` | R (Ω) |
| `table.v` | V (V) |
| `table.i` | I (A) |
| `table.p` | P (W) |
| `table.perResistor` | Each resistor |
| `graph.vi` | Source voltage against current |
| `graph.axis.current` | I (A) |
| `graph.axis.voltage` | V (V) |

### Ripple tank: Measure mode

Source: `apps/site/src/lib/i18n/ripple-measure.ts`. Wavelength task, fit, reveal, CSV.

| Key | Text |
|---|---|
| `tabs.label` | Measure panels |
| `tabs.instrument` | Instrument |
| `tabs.data` | Data |
| `tabs.graph` | Graph |
| `instrument.title` | Find the wavelength |
| `instrument.intro` | Two sources {d} cm apart vibrate in step. A measuring line runs {L} cm in front of them. Choose an antinodal line by its order m, and read where it crosses the measuring line. |
| `instrument.order` | Order m |
| `instrument.orderSlider` | Order slider |
| `instrument.limits` | m = 0 is the middle line. Positive m is on source 2’s side. The measuring line reaches {reach} cm each way. |
| `instrument.take` | Read the position |
| `instrument.last` | Reading {trial}: line m = {order} crosses at x = {x} cm. |
| `instrument.none` | No line of order {order} crosses the measuring line. |
| `task.stepsTitle` | What to do |
| `task.spread` | Read as many lines as you can, on both sides of the middle. Read some of them more than once. |
| `task.fit` | Fit a line to Δ against m. Δ is the path difference, the distance from source 1 minus the distance from source 2. Its slope is the wavelength λ. |
| `task.origin` | The line should pass through the origin, apart from the error in reading the positions. |
| `task.compare` | Reveal the true value and compare it with your λ. |
| `why.title` | Which values are shown and why |
| `why.shown` | You see where a line crosses the measuring line (tape, to 1 mm), with a reading error of about {sigma} mm because a line has some width. The distances r₁ and r₂ from the sources are worked out from that position, d and L. You choose d and L. |
| `why.hidden` | The wavelength is hidden until you reveal it: finding it is the task. The water and the pattern are not shown, because crest spacing would give λ directly. |
| `settings.title` | Settings |
| `settings.separation` | Distance between sources d (cm) |
| `settings.separationSlider` | Source distance slider |
| `settings.distance` | Distance to measuring line L (cm) |
| `settings.distanceSlider` | Line distance slider |
| `settings.noise` | Position reading error |
| `settings.seed` | Reading set: {seed} |
| `settings.newSet` | New reading set |
| `settings.clears` | Changing these settings clears all readings. |
| `table.title` | Readings |
| `table.empty` | No readings yet. |
| `table.order` | order m |
| `table.x` | position x (cm) |
| `table.r1` | r₁ (cm) |
| `table.r2` | r₂ (cm) |
| `table.pathDifference` | path difference Δ (cm) |
| `table.delete` | Delete |
| `table.deleteTrial` | Delete reading {trial} |
| `table.clear` | Clear all |
| `table.download` | Download CSV |
| `fit.title` | Graph and fit |
| `fit.graph` | Δ against m |
| `fit.run` | Fit a line |
| `fit.tableToggle` | View graph as table |
| `fit.axis.m` | m |
| `fit.axis.delta` | Δ (cm) |
| `fit.column.line` | Line (cm) |
| `fit.column.residual` | Residual (cm) |
| `fit.result` | Slope = wavelength: λ = {value} ± {uncertainty} cm. |
| `fit.rest` | Intercept {intercept} ± {interceptSe} cm. R² = {r2}, from {count} readings. |
| `fit.problem.mismatched` | The two columns have different lengths. |
| `fit.problem.notFinite` | A reading is not a number. |
| `fit.problem.tooFewX` | Read 3 or more different orders to fit a line. |
| `fit.problem.noYVariation` | All the path differences are the same, so no line can be judged. |
| `fit.problem.slope` | The fitted slope is not positive, so λ cannot be worked out. |
| `reveal.button` | Reveal the true value |
| `reveal.needsFit` | Fit a line first. |
| `reveal.title` | True value |
| `reveal.lambda` | True wavelength: λ = {value} cm. |
| `reveal.yours` | Your λ = {value} ± {uncertainty} cm is {percent}% {side} the true value. |
| `reveal.above` | above |
| `reveal.below` | below |
| `reveal.intercept` | Your intercept is {intercept} ± {interceptSe} cm. |
| `reveal.originYes` | That is consistent with zero, as it should be for sources in step. |
| `reveal.originNo` | That differs from zero by more than two standard errors. Check that the orders are counted from the middle line. |
| `reveal.why` | Why Δ = mλ: on an antinodal line the two waves arrive in step, so the two paths differ by a whole number of wavelengths. |
| `csv.title` | PhysicsLab measurement data |
| `csv.task` | Ripple tank: find the wavelength from the path difference against the order |
| `csv.seed` | Random seed: {seed} |
| `csv.noise.on` | Tape: reading error sigma {sigma} mm; rounded to {resolution} mm |
| `csv.noise.off` | Tape: reading error off; rounded to {resolution} mm |
| `csv.column.trial` | trial |
| `csv.column.order` | order m |
| `csv.column.separation` | d (cm) |
| `csv.column.distance` | L (cm) |
| `csv.column.x` | x (cm) |
| `csv.column.r1` | r1 (cm) |
| `csv.column.r2` | r2 (cm) |
| `csv.column.pathDifference` | path difference (cm) |

### Circuit lab: Measure mode

Source: `apps/site/src/lib/i18n/circuit-measure.ts`. Resistance task, fit, reveal, CSV.

| Key | Text |
|---|---|
| `tabs.label` | Measure panels |
| `tabs.instrument` | Meters |
| `tabs.data` | Data |
| `tabs.graph` | Graph |
| `instrument.title` | Find the resistance |
| `instrument.intro` | A source is joined to one resistor. Its resistance is hidden. Choose the source voltage, then read the voltmeter across the resistor and the ammeter in the circuit. |
| `instrument.voltage` | Source voltage (V) |
| `instrument.voltageSlider` | Source voltage slider |
| `instrument.limits` | From 0.5 V to 12 V, in steps of 0.5 V. |
| `instrument.take` | Read the meters |
| `instrument.last` | Reading {trial}: voltmeter {v} V, ammeter {i} mA. |
| `task.stepsTitle` | What to do |
| `task.spread` | Read at several different voltages, from low to high. Read some of them more than once. |
| `task.fit` | Fit a line to the current I against the voltage V. By Ohm’s law I = V/R, so the slope is 1/R. |
| `task.origin` | The line should pass through the origin, apart from the errors in reading the meters. |
| `task.compare` | Reveal the true value and compare it with your R. |
| `why.title` | Which values are shown and why |
| `why.shown` | The voltmeter reads to 0.01 V with an error of about {sigmaV} V. The ammeter reads to 1 mA, with an error of about {sigmaA} mA plus {fraction}% of the current. A small current is read less well, so a high voltage gives a better value. |
| `why.hidden` | The resistance is hidden until you reveal it: finding it is the task. The diagram and the lab’s results are not shown, because they would give R directly. |
| `settings.title` | Settings |
| `settings.noise` | Meter reading error |
| `settings.seed` | Reading set: {seed} |
| `settings.newSet` | New reading set |
| `settings.clears` | A new reading set clears all readings. |
| `table.title` | Readings |
| `table.empty` | No readings yet. |
| `table.set` | set V (V) |
| `table.voltage` | voltmeter V (V) |
| `table.current` | ammeter I (mA) |
| `table.delete` | Delete |
| `table.deleteTrial` | Delete reading {trial} |
| `table.clear` | Clear all |
| `table.download` | Download CSV |
| `fit.title` | Graph and fit |
| `fit.graph` | I against V |
| `fit.run` | Fit a line |
| `fit.tableToggle` | View graph as table |
| `fit.axis.voltage` | V (V) |
| `fit.axis.current` | I (mA) |
| `fit.column.line` | Line (mA) |
| `fit.column.residual` | Residual (mA) |
| `fit.result` | Slope = 1/R: R = {value} ± {uncertainty} Ω. |
| `fit.rest` | Intercept {intercept} ± {interceptSe} mA. R² = {r2}, from {count} readings. |
| `fit.problem.mismatched` | The two columns have different lengths. |
| `fit.problem.notFinite` | A reading is not a number. |
| `fit.problem.tooFewX` | Read at 3 or more different voltages to fit a line. |
| `fit.problem.noYVariation` | All the currents are the same, so no line can be judged. |
| `fit.problem.slope` | The fitted slope is not positive, so R cannot be worked out. |
| `reveal.button` | Reveal the true value |
| `reveal.needsFit` | Fit a line first. |
| `reveal.title` | True value |
| `reveal.resistance` | True resistance: R = {value} Ω. |
| `reveal.yours` | Your R = {value} ± {uncertainty} Ω is {percent}% {side} the true value. |
| `reveal.above` | above |
| `reveal.below` | below |
| `reveal.intercept` | Your intercept is {intercept} ± {interceptSe} mA. |
| `reveal.originYes` | That is consistent with zero, as it should be for an ohmic resistor. |
| `reveal.originNo` | That differs from zero by more than two standard errors. A resistor that obeys Ohm’s law gives no current at 0 V. |
| `reveal.why` | Why the slope is 1/R: Ohm’s law gives I = V/R, a straight line through the origin whose slope is 1/R. |
| `csv.title` | PhysicsLab measurement data |
| `csv.task` | Circuit: find the resistance from the current against the voltage |
| `csv.seed` | Random seed: {seed} |
| `csv.noise.on` | Voltmeter: reading error sigma {sigmaV} V, rounded to 0.01 V. Ammeter: reading error sigma {sigmaA} mA plus {fraction}% of the current, rounded to 1 mA |
| `csv.noise.off` | Meters: reading error off; voltmeter rounded to 0.01 V, ammeter to 1 mA |
| `csv.column.trial` | trial |
| `csv.column.set` | set V (V) |
| `csv.column.voltage` | voltmeter V (V) |
| `csv.column.current` | ammeter I (mA) |

### Circuit lab: prediction text

Source: `apps/site/src/lib/i18n/circuit-prediction.ts`. Questions, options, explanations, feedback.

| Key | Text |
|---|---|
| `prediction.title` | Predict first |
| `prediction.why` | Explanation |
| `prediction.commit` | Lock in my answer |
| `prediction.close` | Close the question |
| `prediction.next` | Next question |
| `prediction.yours` | Your prediction: {answer} |
| `prediction.actual` | Result: {answer} |
| `prediction.correct` | You were right. |
| `prediction.wrong` | Not this time. |
| `voltage.question` | A {before} V source drives a current through one resistor of {r} Ω. The source is changed to {after} V. What happens to the current? |
| `voltage.double` | It doubles |
| `voltage.four` | It becomes four times as big |
| `voltage.same` | It stays the same |
| `voltage.evidence` | At {before} V the current is {currentBefore}. At {after} V it is {currentAfter}. |
| `voltage.explanation` | For a resistor that obeys Ohm’s law, I = V/R. The resistance stays the same, so the current is proportional to the voltage: twice the voltage, twice the current. Four times as big would be the power, which goes as V². |
| `series.question` | One resistor of {r1} Ω is joined to a {v} V source. A second resistor of {r2} Ω is added in series with it. What happens to the current from the source? |
| `series.larger` | It gets larger |
| `series.smaller` | It gets smaller |
| `series.same` | It stays the same |
| `series.evidence` | One resistor: {currentBefore}. Both in series, {total} in all: {currentAfter}. |
| `series.explanation` | Resistors in series add: the total resistance is R₁ + R₂, larger than before. The source’s voltage is the same, so by I = V/R the current is smaller. The extra resistor makes it harder for charge to get round the loop. |
| `parallel.question` | One resistor of {r1} Ω is joined to a {v} V source. A second resistor of {r2} Ω is added beside it, in parallel. How does the total resistance of the two compare with the resistors? |
| `parallel.less` | It is less than either resistor |
| `parallel.between` | It is between the two resistors |
| `parallel.sum` | It is the two added together |
| `parallel.evidence` | {r1} Ω and {r2} Ω in parallel have a total resistance of {total}. Added together they would be {sum}. |
| `parallel.explanation` | A second path gives the charge more ways to get round, so the source can push more current: the total resistance goes down. In parallel 1/R = 1/R₁ + 1/R₂, and that is always less than the smaller resistor. |
| `power.question` | Two resistors, {r1} Ω and {r2} Ω, are in series across a {v} V source. Which one turns more electrical energy into heat each second? |
| `power.first` | The {r1} Ω resistor |
| `power.second` | The {r2} Ω resistor |
| `power.equal` | Both the same |
| `power.evidence` | The current is {current} through both. The {r1} Ω resistor uses {power1}; the {r2} Ω resistor uses {power2}. |
| `power.explanation` | In series the same current passes through both, and the power in a resistor is P = I²R. With the same I, the larger resistance has the larger power. In parallel it would be the other way round, because the voltage is the same and P = V²/R. |

### Ripple tank: prediction text

Source: `apps/site/src/lib/i18n/ripple-prediction.ts`. Questions, options, explanations, feedback.

| Key | Text |
|---|---|
| `prediction.title` | Predict first |
| `prediction.why` | Explanation |
| `prediction.commit` | Lock in my answer |
| `prediction.close` | Close the question |
| `prediction.next` | Next question |
| `prediction.watch` | Now press Play and watch to the end. |
| `prediction.yours` | Your prediction: {answer} |
| `prediction.actual` | Result: {answer} |
| `prediction.correct` | You were right. |
| `prediction.wrong` | Not this time. |
| `wavelength.question` | Two sources {d} cm apart make waves of wavelength {before} cm. The wavelength is doubled, to {after} cm. What happens to the number of nodal lines? |
| `wavelength.more` | There are more |
| `wavelength.fewer` | There are fewer |
| `wavelength.same` | It stays the same |
| `wavelength.evidence` | Wavelength {before} cm: {linesBefore} nodal lines. Wavelength {after} cm: {linesAfter}. |
| `wavelength.explanation` | A nodal line is where the path difference is half a wavelength, one and a half, and so on. The path difference can never exceed the distance between the sources, so with longer waves fewer of those values fit. |
| `separation.question` | Waves of wavelength {wavelength} cm come from two sources {before} cm apart. The sources are moved to {after} cm apart. What happens to the number of nodal lines? |
| `separation.more` | There are more |
| `separation.fewer` | There are fewer |
| `separation.same` | It stays the same |
| `separation.evidence` | Sources {before} cm apart: {linesBefore} nodal lines. {after} cm apart: {linesAfter}. |
| `separation.explanation` | The largest possible path difference is the distance between the sources. Moving them apart lets more half wavelengths fit below it, so there are more lines, closer together. |
| `phase.question` | The two sources are now made to vibrate opposite to each other: one is up when the other is down. What does the water do on the middle line, the same distance from both? |
| `phase.maximum` | It moves as much as it can there |
| `phase.minimum` | It hardly moves |
| `phase.between` | Something in between |
| `phase.evidence` | On the middle line the two waves arrive {cycles} of a cycle out of step. |
| `phase.explanation` | Both waves travel the same distance to the middle line, so they arrive as they left: opposite. A crest of one meets a trough of the other and they nearly cancel. |
| `point.question` | A point is {r1} cm from source 1 and {r2} cm from source 2. The sources vibrate in step, with wavelength {wavelength} cm. What does the water do there? |
| `point.maximum` | It moves strongly: the waves arrive in step |
| `point.minimum` | It hardly moves: the waves arrive opposite |
| `point.between` | Something in between |
| `point.evidence` | The path difference is {difference} cm, which is {wavelengths} wavelengths. |
| `point.explanation` | A path difference of a whole number of wavelengths puts the waves in step. A whole number and a half puts them opposite. It is not perfectly still, because the nearer source's wave is a little higher. |

### Waves lab: Measure mode

Source: `apps/site/src/lib/i18n/waves-measure.ts`. Resonance task, fit, reveal, CSV.

| Key | Text |
|---|---|
| `tabs.label` | Measure panels |
| `tabs.instrument` | Instrument |
| `tabs.data` | Data |
| `tabs.graph` | Graph |
| `instrument.title` | Find the mass per metre |
| `instrument.intro` | A string {lengthM} m long is fixed at both ends. Set the tension, then find the frequency at which it resonates as harmonic {n}, using the frequency generator. |
| `instrument.tension` | Tension T (N) |
| `instrument.tensionSlider` | Tension slider |
| `instrument.limits` | Tension {minT} to {maxT} N on a force sensor that reads to 0.1 N. |
| `instrument.take` | Find the resonance |
| `instrument.last` | Reading {trial}: T = {tension} N, the string resonated at {frequency} Hz. |
| `task.stepsTitle` | What to do |
| `task.spread` | Take at least 8 tensions spread from about {minT} to {maxT} N. |
| `task.fit` | Fit a line to f² against T. Its slope is n² / (4L²μ), so μ = n² / (4L² × slope), with n the harmonic and L the length. |
| `task.origin` | The line should pass through the origin, apart from the error in reading the frequency. |
| `task.compare` | Reveal the true value and compare it with your μ. |
| `why.title` | Which values are shown and why |
| `why.shown` | You see the tension (force sensor, to 0.1 N), the length (tape, to 1 cm) and the resonance frequency from the generator, which has a reading error of about {sigma} Hz because the peak of a resonance is not sharp. You choose the length and the harmonic. |
| `why.hidden` | The string’s mass per metre is hidden until you reveal it: finding it is the task. The string is not shown vibrating, because the frequency formula would then give μ directly. |
| `settings.title` | Settings |
| `settings.length` | String length L (m) |
| `settings.lengthSlider` | Length slider |
| `settings.harmonic` | Harmonic n |
| `settings.harmonicSlider` | Harmonic slider |
| `settings.noise` | Frequency reading error |
| `settings.seed` | Reading set: {seed} |
| `settings.newSet` | New reading set |
| `settings.clears` | Changing these settings clears all readings. |
| `table.title` | Readings |
| `table.empty` | No readings yet. |
| `table.frequencySquared` | frequency squared (Hz²) |
| `table.delete` | Delete |
| `table.deleteTrial` | Delete reading {trial} |
| `table.clear` | Clear all |
| `table.download` | Download CSV |
| `fit.title` | Graph and fit |
| `fit.graph` | f² against T |
| `fit.run` | Fit a line |
| `fit.tableToggle` | View graph as table |
| `fit.axis.T` | T (N) |
| `fit.axis.f2` | f² (Hz²) |
| `fit.column.line` | Line (Hz²) |
| `fit.column.residual` | Residual (Hz²) |
| `fit.result` | Slope {slope} ± {slopeSe} Hz²/N, so μ = {n}² / (4 × {lengthM}² × slope) = {value} ± {uncertainty} kg/m. |
| `fit.rest` | Intercept {intercept} ± {interceptSe} Hz². R² = {r2}, from {count} readings. |
| `fit.problem.mismatched` | The two columns have different lengths. |
| `fit.problem.notFinite` | A reading is not a number. |
| `fit.problem.tooFewX` | Take readings at 3 or more different tensions to fit a line. |
| `fit.problem.noYVariation` | All the frequencies are the same, so no line can be judged. |
| `fit.problem.slope` | The fitted slope is not positive, so μ cannot be worked out. |
| `reveal.button` | Reveal the true value |
| `reveal.needsFit` | Fit a line first. |
| `reveal.title` | True value |
| `reveal.mu` | True mass per metre: μ = {value} kg/m. |
| `reveal.yours` | Your μ = {value} ± {uncertainty} kg/m is {percent}% {side} the true value. |
| `reveal.above` | above |
| `reveal.below` | below |
| `reveal.intercept` | Your intercept is {intercept} ± {interceptSe} Hz². |
| `reveal.originYes` | That is consistent with zero, as it should be for this string. |
| `reveal.originNo` | That differs from zero by more than two standard errors. Reading error adds a little to f², but the line should still pass close to the origin. |
| `reveal.why` | Why f² is proportional to T: the wave speed is √(T/μ), and a string fixed at both ends resonates when n half-wavelengths fit on it, so f = n v / 2L. |
| `csv.title` | PhysicsLab measurement data |
| `csv.task` | String and tension: find the mass per metre from f squared against T |
| `csv.seed` | Random seed: {seed} |
| `csv.noise.on` | Frequency generator: reading error sigma {sigma} Hz; rounded to {resolution} Hz |
| `csv.noise.off` | Frequency generator: reading error off; rounded to {resolution} Hz |
| `csv.sensor` | Force sensor: rounded to {resolution} N |
| `csv.column.trial` | trial |
| `csv.column.tension` | tension (N) |
| `csv.column.length` | length (m) |
| `csv.column.harmonic` | harmonic |
| `csv.column.frequency` | frequency (Hz) |
| `csv.column.frequencySquared` | frequency squared (Hz^2) |

### Projectile lab: Measure mode

Source: `apps/site/src/lib/i18n/measure.ts`. Instruments, tasks, fit, reveal.

| Key | Text |
|---|---|
| `settings.title` | Settings |
| `settings.noise` | Timing error (like a real stopwatch) |
| `settings.mystery` | Mystery gravity: g is unknown |
| `settings.seed` | Reading set number {seed} |
| `settings.newSet` | New reading set |
| `settings.clears` | Changing a setting starts a new, empty table. |
| `instrument.title` | Instruments |
| `instrument.g` | A ball is launched horizontally from the height you choose. Time its fall. |
| `instrument.speed` | A ball is launched horizontally at an unknown speed. Time its flight and measure how far it lands. |
| `task.legend` | Task |
| `task.g` | Find g |
| `task.speed` | Find the launch speed |
| `task.stepsTitle` | What to do |
| `task.repeat` | Choose a height and take at least 3 readings there. One reading is a poor guide: about 1 time in 20 it is wrong by more than {twoSigma} s. |
| `task.spread` | Do the same at 5 or more heights, spread widely between {min} and {max} m. |
| `task.fit.g` | Press "Fit a line". The slope of t² against h is 2 / g. |
| `task.fit.speed` | Press "Fit a line". The slope of t against R is 1 / u. |
| `task.compare` | Reveal the true value. Is it within your uncertainty? |
| `why.title` | Which values are shown and why |
| `why.shown` | Shown: the height, which you choose; your stopwatch time, which has a random error of about {sigma} s when timing error is on; and the range from the tape, to the nearest {tape} m. |
| `why.hidden.g` | Hidden: g, which you are finding; the true time of each fall, which would give g at once; and the launch speed, because with it the range would give the true time. |
| `why.hidden.speed` | Hidden: the launch speed, which you are finding; the true time of each flight; and g when mystery gravity is on, because with a known g one tape reading would give the speed without any timing. |
| `instrument.height` | Launch height h (m) |
| `instrument.slider` | Launch height slider |
| `instrument.limits` | Choose a height from {min} to {max} m. |
| `instrument.take` | Take reading |
| `instrument.last` | Trial {trial}: height {height} m, time {time} s, range {range} m. |
| `instrument.hidden` | The true values stay hidden until you have fitted a line and chosen to reveal them. |
| `table.title` | Your readings |
| `table.empty` | No readings yet. |
| `table.delete` | Delete |
| `table.deleteTrial` | Delete trial {trial} |
| `table.clear` | Clear all |
| `table.download` | Download CSV |
| `repeats.title` | Repeated readings at each height |
| `repeats.n` | readings |
| `repeats.mean` | mean t (s) |
| `repeats.sd` | standard deviation (s) |
| `repeats.se` | standard error (s) |
| `repeats.halfRange` | half-range (s) |
| `repeats.none` | needs 2 |
| `fit.title` | Graph and fit |
| `fit.graph.g` | t² against h |
| `fit.graph.speed` | t against R |
| `fit.axis.h` | h (m) |
| `fit.axis.R` | R (m) |
| `fit.axis.t` | t (s) |
| `fit.axis.t2` | t² (s²) |
| `fit.legend.points` | circles: your readings |
| `fit.legend.line` | line: best fit |
| `fit.tableToggle` | View graph as table |
| `fit.column.line` | line |
| `fit.column.residual` | difference |
| `fit.run` | Fit a line |
| `fit.g` | Slope {slope} ± {slopeSe} s²/m, g = {value} ± {uncertainty} m/s² |
| `fit.speed` | Slope {slope} ± {slopeSe} s/m, u = {value} ± {uncertainty} m/s |
| `fit.rest.g` | Intercept {intercept} ± {interceptSe} s², R² = {r2}, {n} readings. |
| `fit.rest.speed` | Intercept {intercept} ± {interceptSe} s, R² = {r2}, {n} readings. |
| `fit.problem.tooFewX` | Take readings at 3 or more different heights to fit a line. |
| `fit.problem.noYVariation` | All your times are equal, so a line cannot be judged. Take more readings. |
| `fit.problem.notFinite` | A reading is not a usable number. Delete it and try again. |
| `fit.problem.mismatched` | The readings are incomplete. Clear the table and try again. |
| `fit.problem.slope` | The slope is not positive, so no value can be found. Take more readings. |
| `reveal.button` | Reveal true values |
| `reveal.needsFit` | Fit a line first. |
| `reveal.title` | True values |
| `reveal.g` | True gravity: g = {value} m/s². |
| `reveal.speed` | True launch speed: u = {value} m/s. |
| `reveal.trueTime` | true t (s) |
| `reveal.trueRange` | true R (m) |
| `tabs.label` | Measurement panels |
| `tabs.instrument` | Instrument |
| `tabs.data` | Data |
| `tabs.graph` | Graph |
| `csv.title` | PhysicsLab measurement data |
| `csv.task.g` | task: find g |
| `csv.task.speed` | task: find the launch speed |
| `csv.seed` | seed: {seed} |
| `csv.noise.on` | stopwatch noise: on (sigma {sigma} s, resolution {resolution} s) |
| `csv.noise.off` | stopwatch noise: off (resolution {resolution} s) |
| `csv.tape` | tape resolution: {resolution} m |
| `csv.mystery.on` | mystery g: on |
| `csv.mystery.off` | mystery g: off |
| `csv.column.trial` | trial |
| `csv.column.height` | launch height h (m) |
| `csv.column.time` | time t (s) |
| `csv.column.timeSquared` | time squared t^2 (s^2) |
| `csv.column.range` | range R (m) |

### Pendulum lab: Measure mode

Source: `apps/site/src/lib/i18n/pendulum-measure.ts`. Stopwatch task, fit, reveal.

| Key | Text |
|---|---|
| `tabs.label` | Measure panels |
| `tabs.instrument` | Instrument |
| `tabs.data` | Data |
| `tabs.graph` | Graph |
| `instrument.title` | Find g |
| `instrument.intro` | Set the length and the amplitude, then time several oscillations together with the stopwatch. |
| `instrument.length` | Length L (m) |
| `instrument.lengthSlider` | Length slider |
| `instrument.amplitude` | Amplitude θ₀ (degrees) |
| `instrument.amplitudeSlider` | Amplitude slider |
| `instrument.amplitudeFixed` | The amplitude is fixed while this set has readings. To change it, use “Repeat at another amplitude” or “Clear all”. |
| `instrument.oscillations` | Oscillations to time (N) |
| `instrument.oscillationsSlider` | Oscillations slider |
| `instrument.limits` | Length {minL} to {maxL} m on a 1 mm ruler. Amplitude {minA}° to {maxA}°. N {minN} to {maxN}. |
| `instrument.take` | Time {n} oscillations |
| `instrument.last` | Reading {trial}: L = {length} m, {n} oscillations took {total} s. |
| `task.stepsTitle` | What to do |
| `task.spread` | Time at least 8 lengths spread from about {minL} to {maxL} m. Lengths that are short or close together make the rounding error large. |
| `task.amplitude` | Keep the amplitude the same for all the lengths in one set. |
| `task.fit` | Fit a line to T² against L. Its slope is 4π²/g, so g = 4π² / slope. |
| `task.compare` | Choose “Repeat at another amplitude”, time the lengths again and compare the two slopes. |
| `why.title` | Which values are shown and why |
| `why.shown` | You see the length (ruler, to 1 mm) and the total time (stopwatch, with a reaction error of about {sigma} s on the whole timing). You choose the amplitude and N. |
| `why.hidden` | g and the true period are hidden until you reveal them: finding g is the task. The pendulum is not shown swinging, because watching it would let you time it without error. |
| `settings.title` | Settings |
| `settings.noise` | Timing error (reaction time) |
| `settings.mystery` | Mystery gravity |
| `settings.seed` | Reading set: {seed} |
| `settings.newSet` | New reading set |
| `settings.clears` | Changing these settings clears all readings. |
| `table.title` | Readings at θ₀ = {amplitude}° |
| `table.empty` | No readings yet. |
| `table.periodSquared` | period squared (s²) |
| `table.previous` | The previous set ({n} readings at θ₀ = {amplitude}°) stays in the graph and in the CSV file. |
| `table.delete` | Delete |
| `table.deleteTrial` | Delete reading {trial} |
| `table.clear` | Clear all |
| `table.download` | Download CSV |
| `fit.title` | Graph and fit |
| `fit.graph` | T² against L |
| `fit.run` | Fit a line |
| `fit.tableToggle` | View graph as table |
| `fit.axis.L` | L (m) |
| `fit.axis.T2` | T² (s²) |
| `fit.column.amplitude` | θ₀ (degrees) |
| `fit.column.line` | Line (s²) |
| `fit.column.residual` | Residual (s²) |
| `fit.result` | At θ₀ = {amplitude}°: slope {slope} ± {slopeSe} s²/m, so g = 4π² / slope = {value} ± {uncertainty} m/s². |
| `fit.rest` | Intercept {intercept} ± {interceptSe} s². R² = {r2}, from {n} readings. |
| `fit.previous` | Previous set, θ₀ = {amplitude}°: slope {slope} ± {slopeSe} s²/m, g = {value} ± {uncertainty} m/s². |
| `fit.legend.current` | This set, θ₀ = {amplitude}°: filled points, solid line |
| `fit.legend.previous` | Previous set, θ₀ = {amplitude}°: hollow points, dashed line |
| `fit.repeat` | Repeat at another amplitude |
| `fit.problem.mismatched` | The two columns have different lengths. |
| `fit.problem.notFinite` | A reading is not a number. |
| `fit.problem.tooFewX` | Take readings at 3 or more different lengths to fit a line. |
| `fit.problem.noYVariation` | All the periods are the same, so no line can be judged. |
| `fit.problem.slope` | The fitted slope is not positive, so g cannot be worked out. |
| `reveal.button` | Reveal true values |
| `reveal.needsFit` | Fit a line first. |
| `reveal.title` | True values |
| `reveal.g` | True gravity: g = {value} m/s². |
| `reveal.set` | At θ₀ = {amplitude}° your g = {value} ± {uncertainty} m/s² is {percent}% {side} the true value. |
| `reveal.above` | above |
| `reveal.below` | below |
| `reveal.modelWrong` | At {amplitude}° the true value is outside your uncertainty: the error bar is precise but the model is wrong. |
| `reveal.why` | A larger swing takes longer than 2π√(L/g), so the slope of T² against L rises and the g worked out from it comes out low: at {amplitude}° the period is {longer}% longer and g is {low}% low. |
| `csv.title` | PhysicsLab measurement data |
| `csv.task` | Pendulum: find g from T squared against L |
| `csv.seed` | Random seed: {seed} |
| `csv.noise.on` | Stopwatch: normal reaction error with sigma {sigma} s, applied once to the whole timing; rounded to {resolution} s |
| `csv.noise.off` | Stopwatch: timing error off; rounded to {resolution} s |
| `csv.ruler` | Ruler: rounded to {resolution} m |
| `csv.mystery.on` | Mystery gravity: on |
| `csv.mystery.off` | Mystery gravity: off |
| `csv.column.trial` | trial |
| `csv.column.length` | length (m) |
| `csv.column.amplitude` | amplitude (degrees) |
| `csv.column.oscillations` | oscillations |
| `csv.column.total` | total time (s) |
| `csv.column.period` | period (s) |
| `csv.column.periodSquared` | period squared (s^2) |

### Spring-mass lab: Measure mode

Source: `apps/site/src/lib/i18n/spring-mass-measure.ts`. Stopwatch and balance task, fit, reveal, CSV.

| Key | Text |
|---|---|
| `tabs.label` | Measure panels |
| `tabs.instrument` | Instrument |
| `tabs.data` | Data |
| `tabs.graph` | Graph |
| `instrument.title` | Find k |
| `instrument.intro` | Choose a mass and a starting displacement, then time several oscillations together with the stopwatch. |
| `instrument.mass` | Mass m (kg) |
| `instrument.massSlider` | Mass slider |
| `instrument.amplitude` | Starting displacement (m) |
| `instrument.amplitudeSlider` | Displacement slider |
| `instrument.oscillations` | Oscillations to time (N) |
| `instrument.oscillationsSlider` | Oscillations slider |
| `instrument.limits` | Mass {minM} to {maxM} kg on a 1 g balance. Displacement {minA} to {maxA} m. N {minN} to {maxN}. |
| `instrument.take` | Time {n} oscillations |
| `instrument.last` | Reading {trial}: m = {mass} kg, {n} oscillations took {total} s. |
| `task.stepsTitle` | What to do |
| `task.spread` | Time at least 8 masses spread from about {minM} to {maxM} kg. |
| `task.fit` | Fit a line to T² against m. Its slope is 4π²/k, so k = 4π² / slope. |
| `task.originSpring` | This spring has a mass of its own, so the fitted line need not pass through the origin. Do not force it to. |
| `task.originNone` | This spring has no mass, so the line should pass through the origin, apart from timing error. |
| `task.compare` | Reveal the true values and compare them with your k and with the intercept. |
| `why.title` | Which values are shown and why |
| `why.shown` | You see the mass (balance, to 1 g) and the total time (stopwatch, with a reaction error of about {sigma} s on the whole timing). You choose the displacement and N. |
| `why.hidden` | k, the true period and the spring’s own mass are hidden until you reveal them: finding k is the task. The block is not shown moving, because watching it would let you time it without error. |
| `settings.title` | Settings |
| `settings.noise` | Timing error (reaction time) |
| `settings.springMass` | Spring has mass |
| `settings.seed` | Reading set: {seed} |
| `settings.newSet` | New reading set |
| `settings.clears` | Changing these settings clears all readings. |
| `table.title` | Readings |
| `table.empty` | No readings yet. |
| `table.periodSquared` | period squared (s²) |
| `table.delete` | Delete |
| `table.deleteTrial` | Delete reading {trial} |
| `table.clear` | Clear all |
| `table.download` | Download CSV |
| `fit.title` | Graph and fit |
| `fit.graph` | T² against m |
| `fit.run` | Fit a line |
| `fit.tableToggle` | View graph as table |
| `fit.axis.m` | m (kg) |
| `fit.axis.T2` | T² (s²) |
| `fit.column.line` | Line (s²) |
| `fit.column.residual` | Residual (s²) |
| `fit.result` | Slope {slope} ± {slopeSe} s²/kg, so k = 4π² / slope = {value} ± {uncertainty} N/m. |
| `fit.rest` | Intercept {intercept} ± {interceptSe} s². R² = {r2}, from {n} readings. |
| `fit.problem.mismatched` | The two columns have different lengths. |
| `fit.problem.notFinite` | A reading is not a number. |
| `fit.problem.tooFewX` | Take readings at 3 or more different masses to fit a line. |
| `fit.problem.noYVariation` | All the periods are the same, so no line can be judged. |
| `fit.problem.slope` | The fitted slope is not positive, so k cannot be worked out. |
| `reveal.button` | Reveal true values |
| `reveal.needsFit` | Fit a line first. |
| `reveal.title` | True values |
| `reveal.k` | True stiffness: k = {value} N/m. |
| `reveal.springMass` | True mass of the spring: mₛ = {value} kg. |
| `reveal.yours` | Your k = {value} ± {uncertainty} N/m is {percent}% {side} the true value. |
| `reveal.above` | above |
| `reveal.below` | below |
| `reveal.intercept` | Your intercept is {intercept} ± {interceptSe} s². |
| `reveal.mass` | With your k it implies a spring mass mₛ = 3k × intercept / 4π² = {mass} ± {massSe} kg. |
| `reveal.massUnknown` | The spring’s mass cannot be determined from this data: the uncertainty of 3k × intercept / 4π² is larger than its value. More readings, small masses and a larger N pin the intercept down better. |
| `reveal.why` | Why the line misses the origin: the coils move too, and for a light spring this acts like about a third of the spring’s mass added to the block, so T² would not reach zero at m = 0. |
| `reveal.whyNone` | With a massless spring T² is proportional to m, so an intercept away from zero comes from timing error. |
| `csv.title` | PhysicsLab measurement data |
| `csv.task` | Spring and mass: find k from T squared against m |
| `csv.seed` | Random seed: {seed} |
| `csv.noise.on` | Stopwatch: timing error sigma {sigma} s; rounded to {resolution} s |
| `csv.noise.off` | Stopwatch: timing error off; rounded to {resolution} s |
| `csv.balance` | Balance: rounded to {resolution} kg |
| `csv.spring.on` | Spring has mass: yes |
| `csv.spring.off` | Spring has mass: no |
| `csv.column.trial` | trial |
| `csv.column.mass` | mass (kg) |
| `csv.column.amplitude` | amplitude (m) |
| `csv.column.oscillations` | oscillations |
| `csv.column.total` | total time (s) |
| `csv.column.period` | period (s) |
| `csv.column.periodSquared` | period squared (s^2) |

### Waves lab: prediction text

Source: `apps/site/src/lib/i18n/waves-prediction.ts`. Questions, options, explanations, feedback.

| Key | Text |
|---|---|
| `prediction.title` | Predict first |
| `prediction.why` | Explanation |
| `prediction.commit` | Lock in my answer |
| `prediction.close` | Close the question |
| `prediction.next` | Next question |
| `prediction.watch` | Now press Play and watch to the end. |
| `prediction.yours` | Your prediction: {answer} |
| `prediction.actual` | Result: {answer} |
| `prediction.correct` | You were right. |
| `prediction.wrong` | Not this time. |
| `tension.question` | A wave travels along a string under a tension of {before} N. The tension is doubled, to {after} N, and nothing else changes. What happens to the speed of the wave? |
| `tension.same` | It stays the same |
| `tension.root` | It rises by a factor of about 1.4 |
| `tension.double` | It doubles |
| `tension.four` | It becomes 4 times as great |
| `tension.evidence` | Speed at {before} N: {speedBefore} m/s. At {after} N: {speedAfter} m/s. |
| `tension.explanation` | The wave speed is √(T/μ). It grows with the square root of the tension, so doubling the tension multiplies the speed by √2, about 1.4. It takes four times the tension to double the speed. |
| `density.question` | A wave travels along a string of mass {before} kg per metre. It is replaced by a string of mass {after} kg per metre, 4 times as heavy, under the same tension. What happens to the speed? |
| `density.half` | It halves |
| `density.quarter` | It falls to a quarter |
| `density.same` | It stays the same |
| `density.double` | It doubles |
| `density.evidence` | Speed with {before} kg/m: {speedBefore} m/s. With {after} kg/m: {speedAfter} m/s. |
| `density.explanation` | The wave speed is √(T/μ), with the mass per metre underneath. Four times the mass per metre divides the speed by √4, which is 2. |
| `frequency.question` | The end of a string is shaken {before} time per second. It is then shaken {after} times per second, with the same string and tension. What happens to the speed of the wave? |
| `frequency.same` | It stays the same |
| `frequency.double` | It doubles |
| `frequency.half` | It halves |
| `frequency.evidence` | At {before} Hz: speed {speedBefore} m/s, wavelength {wavelengthBefore} m. At {after} Hz: speed {speedAfter} m/s, wavelength {wavelengthAfter} m. |
| `frequency.explanation` | The speed depends on the string only: √(T/μ). Shaking faster does not make the wave travel faster. It packs more waves into the same length, so the wavelength v/f becomes half as long. |
| `length.question` | A string {before} m long is fixed at both ends and rings at its lowest frequency. It is replaced by one {after} m long, with the same tension and mass per metre. What happens to the lowest frequency? |
| `length.half` | It halves |
| `length.same` | It stays the same |
| `length.double` | It doubles |
| `length.evidence` | Lowest frequency with {before} m: {frequencyBefore} Hz. With {after} m: {frequencyAfter} Hz. |
| `length.explanation` | In the lowest mode one half wavelength fits on the string, so the wavelength is 2L and the frequency is v/2L. Twice the length gives half the frequency. |

### Projectile lab: prediction text

Source: `apps/site/src/lib/i18n/prediction.ts`. Questions, options, explanations, feedback.

| Key | Text |
|---|---|
| `prediction.title` | Predict first |
| `prediction.why` | Explanation |
| `prediction.start` | Start a prediction |
| `prediction.commit` | Lock in my answer |
| `prediction.close` | Close the question |
| `prediction.next` | Next question |
| `prediction.locked` | Make your prediction first. The results are hidden until then. |
| `prediction.sceneLabel` | The launch is hidden until you make your prediction. |
| `prediction.watch` | Now press Play and watch the whole flight. |
| `prediction.yours` | Your prediction: {answer} |
| `prediction.actual` | Result: {answer} |
| `prediction.correct` | You were right. |
| `prediction.wrong` | Not this time. |
| `prediction.number` | Your answer in metres |
| `prediction.tolerance` | You are right if you are within {tolerance} m. |
| `prediction.metres` | {value} m |
| `speed.question` | A ball is launched from level ground at 45°. If you double the launch speed from 15 m/s to 30 m/s, what happens to the range? |
| `speed.x1` | It stays the same |
| `speed.x2` | It becomes 2 times as long |
| `speed.x3` | It becomes 3 times as long |
| `speed.x4` | It becomes 4 times as long |
| `speed.evidence` | Range went from {before} m (dashed line) to {after} m. |
| `speed.explanation` | On level ground the range is u² sin 2θ / g. It grows with the square of the speed, so double the speed gives four times the range. |
| `angle.question` | A ball is launched from level ground at 25 m/s. Which launch angle gives the longest range? |
| `angle.30` | 30° |
| `angle.45` | 45° |
| `angle.60` | 60° |
| `angle.90` | 90° |
| `angle.evidence` | Range at {angle}°: {range} m. |
| `angle.explanation` | On level ground the range is u² sin 2θ / g. It is largest when sin 2θ = 1, at 45°. The dashed lines show 30° and 60°. This is true only without air resistance. |
| `mass.question` | In this model there is no air resistance. Two balls are launched in the same way. Does the heavier ball land farther? |
| `mass.farther` | Yes, the heavier ball lands farther |
| `mass.same` | No, both land at the same place |
| `mass.shorter` | No, the heavier ball lands shorter |
| `mass.evidence` | The lab has no mass setting: the path does not depend on mass. |
| `mass.explanation` | Without air resistance the only force is gravity, mg. The acceleration is mg / m = g, so the mass cancels out. With air resistance it is different: the size, shape and density of the ball then matter. |
| `guess.question` | A ball is launched from level ground at 30 m/s and 40°. How far away does it land? |
| `guess.evidence` | The ball landed {range} m away. |
| `guess.explanation` | On level ground the range is u² sin 2θ / g: here 30² × sin 80° / 9.81. |

### Pendulum lab: prediction text

Source: `apps/site/src/lib/i18n/pendulum-prediction.ts`. Questions, options, explanations, feedback.

| Key | Text |
|---|---|
| `prediction.title` | Predict first |
| `prediction.why` | Explanation |
| `prediction.commit` | Lock in my answer |
| `prediction.close` | Close the question |
| `prediction.next` | Next question |
| `prediction.watch` | Now press Play and watch to the end. |
| `prediction.yours` | Your prediction: {answer} |
| `prediction.actual` | Result: {answer} |
| `prediction.correct` | You were right. |
| `prediction.wrong` | Not this time. |
| `prediction.number` | Your answer in percent |
| `prediction.tolerance` | You are right if you are within {tolerance} percentage point. |
| `prediction.percent` | {value}% |
| `length.question` | A pendulum 0.5 m long swings through a small angle. If you make it 4 times longer (2 m), what happens to its period? |
| `length.half` | It halves |
| `length.same` | It stays the same |
| `length.double` | It doubles |
| `length.four` | It becomes 4 times as long |
| `length.evidence` | Period at 0.5 m: {before} s. Period at 2 m: {after} s. |
| `length.explanation` | The period of a small swing is 2π√(L/g). It grows with the square root of the length, so 4 times the length gives twice the period. |
| `mass.question` | There is no air resistance. You hang a heavier bob on the same rod and release it from the same angle. What happens to the period? |
| `mass.longer` | It is longer |
| `mass.same` | It is the same |
| `mass.shorter` | It is shorter |
| `mass.evidence` | The lab has no mass setting: mass is not in the equation of motion. |
| `mass.explanation` | The force that pulls the bob back and the inertia that resists it are both proportional to the mass, so the mass cancels. With air resistance it is different: the same drag slows a heavy bob less, so its swing dies away more slowly. |
| `swing.question` | A pendulum is released from 60° instead of a small angle. Does each swing take longer? |
| `swing.slightly` | Yes, slightly longer |
| `swing.same` | No, exactly the same |
| `swing.twice` | Yes, about twice as long |
| `swing.shorter` | No, it takes less time |
| `swing.evidence` | Small-angle formula: {small} s. Exact period at 60°: {exact} s, which is {percent}% longer. |
| `swing.explanation` | The force pulling the bob back is proportional to sin θ. The small-angle formula uses θ instead, which is larger, so it expects a stronger pull and a quicker swing. Watch the two pendulums drift apart. |
| `percent.question` | Roughly how much longer is the period when released from 60° than from 5°? Give your answer in percent. |
| `percent.evidence` | Period from 5°: {small} s. Period from 60°: {large} s. |
| `percent.explanation` | A few percent: small enough to miss by eye in one swing, large enough to make g come out about 13% low if you use the small-angle formula at 60°. |

### Spring-mass lab: prediction text

Source: `apps/site/src/lib/i18n/spring-mass-prediction.ts`. Questions, options, explanations, feedback.

| Key | Text |
|---|---|
| `prediction.title` | Predict first |
| `prediction.why` | Explanation |
| `prediction.commit` | Lock in my answer |
| `prediction.close` | Close the question |
| `prediction.next` | Next question |
| `prediction.watch` | Now press Play and watch to the end. |
| `prediction.yours` | Your prediction: {answer} |
| `prediction.actual` | Result: {answer} |
| `prediction.correct` | You were right. |
| `prediction.wrong` | Not this time. |
| `mass.question` | A {before} kg mass oscillates on a spring with no damping. You replace it with a {after} kg mass, 4 times as much. What happens to the period? |
| `mass.half` | It halves |
| `mass.same` | It stays the same |
| `mass.double` | It doubles |
| `mass.four` | It becomes 4 times as long |
| `mass.evidence` | Period with {before} kg: {periodBefore} s. With {after} kg: {periodAfter} s. |
| `mass.explanation` | The period is 2π√(m/k). It grows with the square root of the mass, so 4 times the mass gives twice the period. |
| `stretch.question` | You release the same mass after stretching the spring {after} m instead of {before} m. What happens to the period? |
| `stretch.longer` | It is longer |
| `stretch.same` | It is the same |
| `stretch.shorter` | It is shorter |
| `stretch.evidence` | Timed in the simulation: released from {before} m, {periodBefore} s. From {after} m, {periodAfter} s. |
| `stretch.explanation` | A bigger stretch gives a bigger pull, so the mass moves faster by just enough to cover the longer distance in the same time. This holds for a spring that obeys Hooke’s law. A pendulum is different: its period grows a little with a bigger swing. |
| `stiffness.question` | You replace a spring of stiffness {before} N/m with a stiffer one of {after} N/m and keep the same mass. What happens to the period? |
| `stiffness.longer` | It is longer |
| `stiffness.same` | It is the same |
| `stiffness.shorter` | It is shorter |
| `stiffness.evidence` | Period at {before} N/m: {periodBefore} s. At {after} N/m: {periodAfter} s. |
| `stiffness.explanation` | A stiffer spring pulls harder at the same stretch, so the mass is turned round sooner. The period is 2π√(m/k), with the stiffness underneath. |
| `damping.question` | A little damping ({damping} kg/s) is added, so that the oscillation slowly dies away. What happens to the period? |
| `damping.shorter` | It is shorter |
| `damping.same` | It is the same |
| `damping.slightly` | It is slightly longer |
| `damping.twice` | It is about twice as long |
| `damping.evidence` | Period without damping: {periodBefore} s. With damping: {periodAfter} s, which is {percent}% longer. |
| `damping.explanation` | The damping force opposes the motion, so each swing takes a little longer. For light damping the effect on the period is small, even though the swing visibly shrinks. With heavy damping the mass does not oscillate at all. |

### Projectile lab: challenges

Source: `apps/site/src/lib/i18n/challenges.ts`. Goals, results, panel text.

| Key | Text |
|---|---|
| `challenge.title` | Challenges |
| `challenge.choose` | Pick a challenge. |
| `challenge.change` | You can change: {list}. |
| `challenge.fixed` | Fixed: {list}. |
| `challenge.range` | {name} {min} to {max} |
| `challenge.separator` | ;  |
| `challenge.value` | {name} {value} |
| `challenge.how` | Set your values, then launch. The results stay hidden until you do. |
| `challenge.notYet` | Not yet |
| `challenge.success` | Success |
| `challenge.others` | Other challenges |
| `challenge.close` | Close challenges |
| `target.title` | Hit the target |
| `target.goal` | Land the ball {target} m away, within {tolerance} m. |
| `target.result` | Your ball landed {range} m away. |
| `cliff.title` | Farthest from a cliff |
| `cliff.goal` | From a {height} m cliff at {speed} m/s, find the angle that gives the longest range, within {tolerance}°. |
| `cliff.miss` | {angle}° gave {range} m. Another angle goes farther. |
| `cliff.hit` | {angle}° gave {range} m. The best angle is {best}°, giving {bestRange} m. |
| `height.title` | Reach the height gently |
| `height.goal` | Reach a maximum height of {target} m (within {tolerance} m) using as little speed as you can: within {slack} m/s of the least possible. |
| `height.miss` | Your highest point was {height} m. |
| `height.fast` | You reached {height} m, but a slower launch can do it too. |
| `height.hit` | You reached {height} m. The least possible speed is {least} m/s. |

### Projector view

Source: `apps/site/src/lib/i18n/projector.ts`. Shortcut legend.

| Key | Text |
|---|---|
| `projector.label` | Projector view |
| `projector.params` | Parameters |
| `projector.shortcuts` | Keyboard shortcuts |
| `projector.space` | Space |
| `projector.key.play` | Play or pause |
| `projector.key.reset` | Reset |
| `projector.key.step` | Change {name} (Shift: ten steps) |
| `projector.key.choose` | Choose the parameter |
| `projector.key.exit` | Exit projector view |

### Theory pages: page text around the content

Source: `apps/site/src/lib/i18n/theory.ts`. Banner, table headings, labels.

| Key | Text |
|---|---|
| `theory.draftBanner` | Draft: not independently reviewed |
| `theory.author` | Author |
| `theory.reviewer` | Reviewer |
| `theory.reviewStatus` | Review status |
| `theory.lastReviewed` | Last reviewed |
| `theory.syllabus` | Syllabus tags |
| `theory.syllabusTag` | {board}: class {class}, chapter {chapter}, outcome {outcome} |
| `theory.references` | References |
| `theory.license` | Text on this page: CC BY 4.0. |
| `theory.toLab` | Try it in the projectile lab |
| `theory.toPendulumLab` | Try it in the pendulum lab |
| `theory.table.caption` | The small-angle approximation at different amplitudes |
| `theory.table.degrees` | Amplitude |
| `theory.table.radians` | θ (radians) |
| `theory.table.sine` | sin θ |
| `theory.table.force` | Force overstated by |
| `theory.table.period` | Period longer by |
| `theory.pendulumLink` | Pendulum theory |
| `theory.springLink` | Spring theory |
| `theory.toSpringLab` | Try it in the spring lab |
| `theory.wavesLink` | Waves theory |
| `theory.toWavesLab` | Try it in the waves lab |
| `theory.rippleLink` | Ripple tank theory |
| `theory.toRippleLab` | Try it in the ripple tank |
| `theory.circuitLink` | Circuit theory |
| `theory.toCircuitLab` | Try it in the circuit lab |
| `theory.breadcrumb` | You are here |
| `theory.crumb` | Theory |
| `theory.onThisPage` | On this page |
| `theory.tryIt` | Try it yourself |
| `theory.tryItBody` | Change the values in the lab, then check the results against this page. |

### Site pages

Source: `apps/site/src/lib/i18n/site.ts`. Description, offline and 404 pages.

| Key | Text |
|---|---|
| `site.description` | A free, open-source virtual physics lab for secondary school students: motion, oscillations, waves and circuits. |
| `site.title` | {page} \| {app} |
| `site.language` | Language |
| `nav.label` | Main |
| `nav.projectile` | Projectile lab |
| `nav.pendulum` | Pendulum lab |
| `nav.springMass` | Spring lab |
| `nav.waves` | Waves lab |
| `nav.ripple` | Ripple tank |
| `nav.circuit` | Circuits |
| `nav.teacher` | For teachers |
| `nav.about` | About |
| `embed.open` | Open in PhysicsLab |
| `notfound.title` | Page not found |
| `notfound.body` | There is no page at this address. It may have moved, or the address may have a typo. |
| `notfound.home` | Go to the home page |
| `offline.title` | You are offline |
| `offline.body` | This page is not saved on this device. Pages you have already opened here still work: choose one. |

### Home page

Source: `apps/site/src/lib/i18n/home.ts`. Tagline, lab descriptions, tags and the four steps.

| Key | Text |
|---|---|
| `home.eyebrow` | Free, open source, works offline |
| `home.tagline` | Run it. Measure it. Explain it. |
| `home.openProjectile` | Open projectile lab |
| `home.openPendulum` | Open pendulum lab |
| `home.factPhones` | Made for low-cost phones |
| `home.factOffline` | Works without a connection |
| `home.factPrivate` | No account, no cookies |
| `home.stepsEyebrow` | How a lab works |
| `home.stepsTitle` | Four steps, in every lab |
| `home.step1` | Predict |
| `home.step1Body` | Commit to an answer first. |
| `home.step2` | Run |
| `home.step2Body` | Change a value and watch. |
| `home.step3` | Measure |
| `home.step3Body` | Read it off, with noise. |
| `home.step4` | Explain |
| `home.step4Body` | Match it to the theory. |
| `home.labsEyebrow` | Labs |
| `home.labsTitle` | Choose an experiment |
| `home.labsBody` | Each lab has guided and free modes. Some also have a measure mode and a theory page. |
| `home.projectileSubject` | Mechanics: motion in two dimensions |
| `home.pendulumSubject` | Mechanics: oscillations |
| `home.wavesSubject` | Waves: transverse waves |
| `home.rippleSubject` | Waves: interference |
| `home.circuitSubject` | Electricity: current and resistance |
| `home.projectileBlurb` | Launch from any height and find the range, the peak and the time of flight. |
| `home.pendulumBlurb` | Time the swings, then test how period depends on length and amplitude. |
| `home.wavesBlurb` | Send a wave along a string, see speed, frequency and wavelength connect, then fix both ends to make standing waves. |
| `home.springBlurb` | Set a block on a spring moving, and see what mass, stiffness and damping change. |
| `home.rippleBlurb` | Two sources in shallow water: see where their waves add up and where they cancel. |
| `home.circuitBlurb` | Change the voltage and the resistors, and see how current, voltage and power follow Ohm's law. |
| `home.modes` | Modes |
| `home.open` | Open lab |
| `home.teachTitle` | For teachers |
| `home.teachLinks` | Assignment links with locked values |
| `home.teachProjector` | A projector view you can drive from the keyboard |
| `home.teachEmbed` | Put a lab on your own page |

### Footer and About page

Source: `apps/site/src/lib/i18n/about.ts`. Licence line, draft status, mission, review status, attribution and the privacy note.

| Key | Text |
|---|---|
| `footer.label` | Site information |
| `footer.licence` | Code: MIT licence. Original content: CC BY 4.0. Third-party material keeps its own licence. |
| `footer.status` | Draft: the physics content has not yet had an outside review. |
| `footer.about` | About |
| `footer.repository` | Repository |
| `footer.contact` | Contact: TODO-owner (contact address) |
| `about.title` | About PhysicsLab |
| `about.intro` | PhysicsLab is a free, open-source virtual physics lab. It is a draft: please read what has and has not been checked below. |
| `about.mission.h` | Mission |
| `about.mission.body` | Many students meet physics practicals only on paper, or share one set of apparatus between a whole class. PhysicsLab lets a student do the experiment themselves: predict, run, measure and explain, on a phone, offline, at no cost. |
| `about.audience.h` | Who it is for |
| `about.audience.body` | Secondary and intermediate students, mainly in Pakistan and South Asia, and their teachers. It is designed for low-end Android phones and for places where the connection is slow or absent. An Urdu version is planned; this site is English only for now. |
| `about.labs.h` | What the labs do |
| `about.labs.projectile` | Projectile motion: launch from any height and find the range, the highest point and the time of flight. |
| `about.labs.pendulum` | Simple pendulum: time the swings and test how the period depends on length and amplitude. |
| `about.labs.more` | Also: a mass on a spring, waves on a string, a ripple tank and simple circuits. |
| `about.labs.measure` | Every lab has a Measure mode: read values off the screen with realistic error, the way a real practical works, then check them against the theory. Each lab has a theory page that explains the physics. |
| `about.labs.teachers` | Teachers can show a lab on a projector, build a link that sets up a task for a class, or put a lab on their own page. |
| `about.review.h` | Review status |
| `about.review.body` | No content on this site has had a physics review yet. The calculations are checked by automated tests against known formulas, but the explanations, questions and worked examples have not been read by an outside physics teacher or physicist. Treat everything as a draft until a page says otherwise. Syllabus tags are placeholders and do not name official chapter or outcome codes. |
| `about.review.report` | If you find a mistake in the physics, please report it. See how below. |
| `about.contribute.h` | How to contribute |
| `about.contribute.body` | The project is open. You can report a physics error or a bug, suggest an improvement, review a theory page, or help with a translation. Start with the guide for contributors, or open an issue. |
| `about.contribute.guide` | Guide for contributors |
| `about.contribute.issues` | Open an issue |
| `about.contribute.contact` | Contact: TODO-owner (contact address) |
| `about.attribution.h` | Licences and attribution |
| `about.attribution.code` | The source code is licensed under the MIT licence. |
| `about.attribution.content` | Original content (theory text, explanations, diagrams and documentation) is licensed under Creative Commons Attribution 4.0 (CC BY 4.0). You may copy and adapt it, including in class, if you credit it. |
| `about.attribution.credit` | Please credit it as: PhysicsLab by Afzaal Ahmad, CC BY 4.0. |
| `about.attribution.third` | Third-party material keeps its own licence, with its source recorded next to it. We do not copy text or pictures from other simulations or textbooks. |
| `about.privacy.h` | Privacy |
| `about.privacy.intro` | This is what the site does with your data, in plain words. |
| `about.privacy.cookies` | No cookies. The site does not set or read cookies. |
| `about.privacy.accounts` | No accounts. There is nothing to sign in to, and the site has no server code of its own. |
| `about.privacy.analytics` | No analytics or tracking. The site loads no outside scripts, fonts or images: every file comes from the site itself. |
| `about.privacy.storage` | Nothing you do is stored. Your predictions, measurements and results stay in the page and are gone when you close or reload it. The site does not use local storage or any other store for them. |
| `about.privacy.links` | Links and downloads stay on your device. The settings of an experiment are written into the address in your browser, and a CSV download is made in your browser from numbers already on your screen. Nothing is uploaded. If you share a link, you are the one who sends it. |
| `about.privacy.worker` | Offline use. After your first visit, a service worker saves the site's own files (pages, scripts, styles and fonts that ship with the site) on your device so that the labs work without a connection. It saves no data about you. To remove it, clear this site's data in your browser. |
| `about.privacy.host` | Like any web page, opening one sends a normal request to the server that hosts the site, which sees the address you asked for and your network address. The site adds nothing to that request. |
| `about.privacy.links.out` | Links to other sites, such as the repository, take you to places with their own policies. |

### Teacher page (assignment links)

Source: `apps/site/src/lib/i18n/teacher.ts`. Form labels and notes for teachers.

| Key | Text |
|---|---|
| `teacher.title` | Assignment links |
| `teacher.intro` | Choose a lab and a starting setup, and copy a link or a piece of HTML for your students. Nothing is stored and nothing is sent anywhere: the setup is in the link itself. |
| `teacher.lab` | Lab |
| `teacher.mode` | Mode |
| `teacher.mode.guided` | Guided |
| `teacher.mode.free` | Free |
| `teacher.mode.advanced` | Advanced |
| `teacher.values` | Starting values |
| `teacher.lockNote` | Locked values are a convenience for setting a class up, not for assessment: a student can change the link. |
| `teacher.lock` | Lock this value (students see it, read-only, as set by you) |
| `teacher.question` | Start with a prediction question |
| `teacher.questionNone` | No question |
| `teacher.questionOption` | {number}. {text} |
| `teacher.challenge` | Start with a challenge |
| `teacher.challengeNone` | No challenge |
| `teacher.questionChallengeNote` | A question and a challenge cannot both be chosen. |
| `teacher.projector` | Open in the projector view |
| `teacher.link` | Link for students |
| `teacher.copyLink` | Copy link |
| `teacher.embed` | HTML to embed the lab in a page |
| `teacher.copyEmbed` | Copy HTML |
| `teacher.copied` | Copied. |
| `teacher.copyFailed` | Could not copy. Select the text and copy it yourself. |
| `teacher.preview` | Preview |
| `teacher.showPreview` | Show the preview |
| `teacher.hidePreview` | Hide the preview |
| `teacher.previewTitle` | Preview of the lab as students will see it |
| `teacher.embedTitle` | {lab}: PhysicsLab |

## 4. Theory pages

### Projectile motion

Source: `apps/site/src/content/en/theory/projectile.md` (Markdown; formulas are LaTeX between `$` signs; numbers are the ones the page shows, computed by the engine).

````markdown
---
title: "Projectile motion: the theory"
author: "Afzaal Ahmad"
reviewer: "Afzaal Ahmad"
lastReviewed: "never"
reviewStatus: "draft, not yet reviewed"
syllabus:
  - TODO-verify-punjab
  - TODO-verify-federal
  - TODO-verify-cambridge
references:
  - "D. Halliday, R. Resnick and J. Walker, Fundamentals of Physics, section on projectile motion (verify edition and chapter)."
  - "H. D. Young and R. A. Freedman, University Physics, section on projectile motion (verify edition and chapter)."
---

## The question

You launch a ball. Where does it land? How long is it in the air? Which angle sends it farthest?

## Assumptions

The results on this page are true only for a simple model:

- The ball is a point. It does not spin.
- Gravity has the same strength everywhere and points straight down.
- There is **no air resistance**.
- The landing ground is flat. The Earth's curve and rotation are ignored.
- The launch point is on the ground or above it.

A real ball in air lands shorter, especially if it is light, large or fast.

## Derivation

We call the launch speed $u$, the launch angle $\theta$, the launch height $h$ and gravity $g$.
Distance along the ground is $x$. Height is $y$.

### 1. Split the velocity into two parts

At the start, the velocity has a horizontal part and a vertical part.

<!-- formula: components -->

$$
u_x = u\cos\theta \qquad u_y = u\sin\theta
$$

Gravity acts only downwards. So the two directions can be treated separately.

### 2. Horizontal motion

Nothing pushes or pulls sideways. The horizontal speed stays the same.

<!-- formula: x-of-t -->

$$
x(t) = u t\cos\theta
$$

### 3. Vertical motion

Gravity gives a constant downward acceleration $g$.

<!-- formula: y-of-t -->

$$
y(t) = h + u t\sin\theta - \tfrac{1}{2} g t^2
$$

The velocity at time $t$ is:

<!-- formula: velocity -->

$$
v_x = u\cos\theta \qquad v_y = u\sin\theta - g t
$$

### 4. The shape of the path

Use $t = x / (u\cos\theta)$ in the equation for $y$. This works for any angle below $90^\circ$.

<!-- formula: trajectory -->

$$
y = h + x\tan\theta - \frac{g x^2}{2 u^2\cos^2\theta}
$$

This is a parabola.

### 5. Flight time

The ball lands when $y = 0$. Solve the equation for $y(t)$ and keep the positive answer.

<!-- formula: flight-time -->

$$
T = \frac{u\sin\theta + \sqrt{u^2\sin^2\theta + 2 g h}}{g}
$$

The horizontal distance travelled in that time is the range.

<!-- formula: range -->

$$
R = u T\cos\theta
$$

### 6. Maximum height

At the highest point the vertical velocity is zero. This happens at $t = u\sin\theta / g$.

<!-- formula: max-height -->

$$
H = h + \frac{u^2\sin^2\theta}{2 g}
$$

### 7. Range from level ground

If $h = 0$, the flight time is $2u\sin\theta / g$. Then:

<!-- formula: level-range -->

$$
R = \frac{u^2\sin 2\theta}{g}
$$

The largest value of $\sin 2\theta$ is 1. It happens when $\theta = 45^\circ$.

### 8. Why the best angle is below 45° from a height

From a height, the ball already has extra time to fall. It pays to use more of the speed
sideways and less upwards.

To find the best angle, put $x = R$ and $y = 0$ into the path. Write $k = \tan\theta$ and use
$1/\cos^2\theta = 1 + k^2$.

<!-- formula: landing-condition -->

$$
0 = h + R k - \frac{g R^2 (1 + k^2)}{2 u^2}
$$

At the longest range, a small change in $k$ does not change $R$. Differentiate with respect to
$k$ and set $\mathrm{d}R/\mathrm{d}k = 0$:

<!-- formula: best-tangent -->

$$
k = \frac{u^2}{g R}
$$

Put this back into the equation above and solve for $R$:

<!-- formula: best-range -->

$$
R_{\max} = \frac{u}{g}\sqrt{u^2 + 2 g h}
$$

<!-- formula: best-angle -->

$$
\theta^* = \arctan\frac{u}{\sqrt{u^2 + 2 g h}}
$$

When $h = 0$ the fraction equals 1, so $\theta^* = 45^\circ$. When $h > 0$ the fraction is less
than 1, so $\theta^*$ is **less than** $45^\circ$.

## Worked example

A ball is launched at 20 m/s, 30° above the horizontal, from 15 m above
the ground. Take $g = 9.81\ \mathrm{m/s^2}$.

**Velocity parts**

$$
u_x = 17.32\ \mathrm{m/s} \qquad u_y = 10.00\ \mathrm{m/s}
$$

**Highest point.** It is reached after 1.02 s.

$$
H = 20.10\ \mathrm{m}
$$

**Flight time**

$$
T = \frac{ 10.00 + 19.86 }{ 9.81 } = 3.04\ \mathrm{s}
$$

Here 19.86 m/s is the value of the square root. It is also the downward speed at landing.

**Range**

$$
R = u_x T = 52.72\ \mathrm{m}
$$

If you multiply the rounded values of $u_x$ and $T$, you get a slightly different answer. Keep
extra digits until the last step.

**Landing.** The ball hits the ground at 26.35 m/s, at 48.90° below the
horizontal.

**Could another angle go farther?** Yes. For this speed and height the best angle is
37.20°, which gives 53.72 m.

The numbers shown are rounded. The calculations use the unrounded values.

## Common misconceptions

**"A heavier ball lands farther."** In this model the mass cancels out, so it makes no
difference. In real air, size, shape and density matter.

**"At the highest point the ball stops."** Only the vertical velocity is zero there. The ball is
still moving sideways, unless it was launched straight up.

**"At the highest point there is no acceleration."** Gravity still acts. The acceleration is $g$
downwards during the whole flight.

**"45° always gives the longest range."** Only from level ground and without air resistance.

**"The ball slows down sideways."** Without air resistance the horizontal speed never changes.

**"A ball thrown sideways takes longer to fall than a dropped ball."** From the same height they
take the same time, because both start with no vertical velocity.
````

### Simple pendulum

Source: `apps/site/src/content/en/theory/pendulum.md` (Markdown; formulas are LaTeX between `$` signs; numbers are the ones the page shows, computed by the engine).

````markdown
---
title: "Simple pendulum: the theory"
author: "Afzaal Ahmad"
reviewer: "Afzaal Ahmad"
lastReviewed: "never"
reviewStatus: "draft, not independently reviewed"
syllabus:
  - TODO-verify-punjab
  - TODO-verify-federal
  - TODO-verify-cambridge
references:
  - "D. Halliday, R. Resnick and J. Walker, Fundamentals of Physics, section on pendulums (verify edition and chapter)."
  - "H. D. Young and R. A. Freedman, University Physics, section on the simple pendulum (verify edition and chapter)."
  - "M. Abramowitz and I. A. Stegun, Handbook of Mathematical Functions, chapter on elliptic integrals (verify edition and chapter)."
---

## The question

A weight swings on the end of a rod. How long does one swing take? What can change that time, and
what cannot?

## Assumptions

The results on this page are true only for a simple model:

- The bob is a point. All the mass is in it.
- The rod is rigid and has no mass.
- The pendulum swings in one flat plane.
- Gravity has the same strength everywhere and points straight down.
- It is released from rest.
- There is no friction and **no air resistance**, until the section on damping.

## Derivation

We call the length of the rod $L$, the mass of the bob $m$ and gravity $g$. The angle from the
downward vertical is $\theta$, in radians. The pendulum is released at the angle $\theta_0$, called
the **amplitude**.

### 1. The restoring force

Gravity pulls the bob down with a force $mg$. Only the part of it along the arc changes how fast the
bob moves. It always points back towards the lowest point, so it carries a minus sign.

<!-- formula: restoring-force -->

$$
F = -mg\sin\theta
$$

### 2. The equation of motion

The bob moves along an arc, so its acceleration along the arc is $L\ddot\theta$. Here
$\ddot\theta$ is the angular acceleration. Newton's second law gives:

<!-- formula: newton -->

$$
mL\ddot\theta = -mg\sin\theta
$$

<!-- formula: equation -->

$$
\ddot\theta = -\frac{g}{L}\sin\theta
$$

### 3. Why the mass does not matter

The mass $m$ appears on both sides, so it cancels. A heavier bob is pulled harder, but it is also
harder to move, in exactly the same proportion. The motion depends only on $g$, $L$ and the starting
angle.

### 4. The small-angle approximation

The equation above has no simple solution, because of the sine. For a small angle in radians,
$\sin\theta$ is nearly equal to $\theta$:

<!-- formula: linear -->

$$
\ddot\theta = -\frac{g}{L}\theta
$$

For a release from rest, its solution is:

<!-- formula: solution -->

$$
\theta(t) = \theta_0\cos(\sqrt{g/L}\,t)
$$

How good is the approximation? The table shows how much larger $\theta$ is than $\sin\theta$, and so
how much it overstates the restoring force, and how much longer the true period is than the formula
in the next section.

[[small-angle-table]]

### 5. The period

One full swing, there and back, ends when the cosine has turned through a full circle. So the
period of a small swing is:

<!-- formula: small-period -->

$$
T_0 = 2\pi\sqrt{\frac{L}{g}}
$$

A longer pendulum is slower. Four times the length gives twice the period.

### 6. Larger swings take longer

At a large angle $\sin\theta$ is smaller than $\theta$. The real pull back is weaker than the
approximation says, so the swing takes longer. The exact period uses $K$, the complete elliptic
integral of the first kind. It is a standard function, and we state the result without deriving it:

<!-- formula: exact-period -->

$$
T = \frac{2T_0}{\pi}K(k) \qquad k = \sin\frac{\theta_0}{2}
$$

For amplitudes that are not too large, this series is very close:

<!-- formula: series -->

$$
\frac{T}{T_0} = 1 + \frac{\theta_0^2}{16} + \frac{11\theta_0^4}{3072} + \cdots
$$

At 60° the exact period is 7.3% longer than $T_0$.

This matters when you measure $g$. If you time a large swing and then use the small-angle formula,
the value you find is:

<!-- formula: g-found -->

$$
g_{\mathrm{found}} = g\,\frac{T_0^2}{T^2}
$$

At 60° that is 13.2% too low, however carefully you time it.

### 7. Damping

Friction and air take energy away, so the swings grow smaller. A simple model adds a term in
proportion to the angular velocity $\dot\theta$, with a coefficient $c$:

<!-- formula: damped -->

$$
\ddot\theta = -\frac{g}{L}\sin\theta - c\dot\theta
$$

For small angles and light damping, the swing has a slightly lower angular frequency:

<!-- formula: damped-frequency -->

$$
\omega_d = \sqrt{\frac{g}{L} - \frac{c^2}{4}}
$$

Released from rest, the angle is then:

<!-- formula: damped-solution -->

$$
\theta(t) = \theta_0 e^{-ct/2} f(t)
$$

where

<!-- formula: damped-shape -->

$$
f(t) = \cos\omega_d t + \frac{c}{2\omega_d}\sin\omega_d t
$$

The mass is not in these equations because $c$ is given directly. For a real bob in air, the same
drag slows a heavy bob less than a light one, so then the mass does matter.

## Worked example

A pendulum 0.75 m long is released at 45°. Take $g = 9.81\ \mathrm{m/s^2}$.

**Small-angle period**

$$
T_0 = 2\pi\sqrt{\frac{ 0.75 }{ 9.81 }} = 1.737\ \mathrm{s}
$$

**Exact period.** The amplitude is 0.7854 radians, and $k = 0.3827$.

$$
T = 1.807\ \mathrm{s}
$$

The exact period is 4.00% longer than $T_0$. The first terms of the series give a ratio of
1.03992, and the exact ratio is 1.03997.

**Ten swings.** The small-angle formula expects 17.37 s. A real pendulum takes
18.07 s.

**Finding g.** If you put the real period into the small-angle formula, you get
$9.07\ \mathrm{m/s^2}$, which is 7.5% too low.

The numbers shown are rounded. The calculations use the unrounded values.

## Common misconceptions

**"A heavier bob swings faster."** In this model the mass cancels out, so it makes no difference.

**"The period does not depend on the amplitude at all."** It is nearly true for small swings only.
A swing released at 60° takes 7.3% longer.

**"Twice the length gives twice the period."** The period grows with the square root of the length.
It takes four times the length to double it.

**"At the lowest point there is no force on the bob."** The bob is moving in a circle there, so
there is a force towards the pivot. Only the force along the arc is zero.

**"At the end of a swing the bob has no acceleration."** It is momentarily at rest there, but the
restoring force is at its largest.

**"Damping changes nothing but the size of the swing."** It also makes each swing take slightly
longer, though with light damping the change is very small.
````

The page also contains this computed table (from `apps/site/src/experiments/pendulum/theory-values.ts`), at the place marked `[[small-angle-table]]` above:

| degrees | radians | sine | force | period |
|---|---|---|---|---|
| 5° | 0.0873 | 0.0872 | 0.13% | 0.05% |
| 10° | 0.1745 | 0.1736 | 0.51% | 0.19% |
| 20° | 0.3491 | 0.3420 | 2.06% | 0.77% |
| 30° | 0.5236 | 0.5000 | 4.72% | 1.74% |
| 45° | 0.7854 | 0.7071 | 11.07% | 4.00% |
| 60° | 1.0472 | 0.8660 | 20.92% | 7.32% |
| 90° | 1.5708 | 1.0000 | 57.08% | 18.03% |

### Mass on a spring

Source: `apps/site/src/content/en/theory/spring-mass.md` (Markdown; formulas are LaTeX between `$` signs; numbers are the ones the page shows, computed by the engine).

````markdown
---
title: "Mass on a spring: the theory"
author: "Afzaal Ahmad"
reviewer: "Afzaal Ahmad"
lastReviewed: "never"
reviewStatus: "draft, not independently reviewed"
syllabus:
  - TODO-verify-punjab
  - TODO-verify-federal
  - TODO-verify-cambridge
references:
  - "TODO-verify: a textbook section on Hooke's law and simple harmonic motion."
  - "TODO-verify: a textbook section on damped oscillations."
  - "TODO-verify: a source for the effective mass of a spring."
---

## The question

A block is pulled out on a spring and let go. How long does one swing take? What changes that time,
and what does not?

## Assumptions

The results on this page are true only for a simple model:

- The block is a point. All the mass is in it.
- The spring has no mass, until the section on a real spring.
- The spring obeys Hooke's law however far it is stretched or squeezed.
- The block moves along one horizontal line, so gravity plays no part.
- It is released from rest.
- There is no friction and no air resistance, until the section on damping.

## Derivation

We call the mass of the block $m$ and the stiffness of the spring $k$, in newtons per metre. The
displacement $x$ is measured from the place where the spring is neither stretched nor squeezed,
called **equilibrium**. The block is released at $x = A$, the **amplitude**.

### 1. Hooke's law

A stretched spring pulls back and a squeezed spring pushes back. The force grows in proportion to
the displacement, and the minus sign says that it always points towards equilibrium.

<!-- formula: hooke -->

$$
F = -kx
$$

### 2. The equation of motion

Newton's second law says that force is mass times acceleration. Here $\ddot x$ is the
acceleration.

<!-- formula: newton -->

$$
m\ddot x = -kx
$$

It is convenient to write one letter for the combination of $k$ and $m$:

<!-- formula: omega -->

$$
\ddot x = -\omega_0^2 x \qquad \omega_0 = \sqrt{\frac{k}{m}}
$$

An acceleration that is proportional to the displacement, and opposite to it, is called **simple
harmonic motion**.

### 3. The solution

For a release from rest, the displacement follows a cosine:

<!-- formula: solution -->

$$
x(t) = A\cos\omega_0 t
$$

and the velocity follows a sine:

<!-- formula: velocity -->

$$
v(t) = -\omega_0 A\sin\omega_0 t
$$

The block is fastest as it passes through equilibrium, where its speed is:

<!-- formula: max-speed -->

$$
v_{\max} = \omega_0 A
$$

### 4. The period

One full swing, there and back, ends when the cosine has turned through a full circle:

<!-- formula: period -->

$$
T_0 = 2\pi\sqrt{\frac{m}{k}}
$$

The number of swings in each second is the **frequency**, $f = 1/T_0$.

### 5. Why the mass matters and the amplitude does not

The spring's force depends only on how far it is stretched. A larger mass is no harder pulled, but
it is harder to move, so it takes longer. The period grows with the square root of the mass: four
times the mass gives twice the period. A pendulum is different, because gravity pulls a heavier bob
harder in the same proportion.

The amplitude does not appear in the period. Released from twice as far, the block has twice as far
to go, but the force is twice as large at every point, so its speed is doubled too. The two cancel
exactly. This holds only while Hooke's law holds.

### 6. Energy changes form

The moving block has kinetic energy and the stretched spring has potential energy:

<!-- formula: energy -->

$$
E = \tfrac12 mv^2 + \tfrac12 kx^2
$$

At the ends of the swing the block is at rest and all the energy is in the spring. At equilibrium
the spring is relaxed and all of it is kinetic. Without damping the total never changes, and equals
its value at release:

<!-- formula: energy-total -->

$$
E = \tfrac12 kA^2
$$

### 7. A real spring has mass

The coils move too: the fixed end is still, and the other end moves with the block. For a spring
that is light compared with the block, the effect is close to that of adding a third of the spring's
mass $m_s$ to the block:

<!-- formula: heavy-spring -->

$$
T \approx 2\pi\sqrt{\frac{m + m_s/3}{k}}
$$

This is an approximation, not the exact motion of a heavy spring. It means that a graph of $T^2$
against $m$ is still a straight line with the same slope, but it need not pass through the origin.

### 8. Damping

Friction and air take energy away. A simple model adds a force proportional to the velocity and
against it, with a coefficient $c$ in kilograms per second:

<!-- formula: damped -->

$$
m\ddot x = -kx - c\dot x
$$

The energy then only falls, at a rate that is largest where the block is fastest:

<!-- formula: energy-rate -->

$$
\frac{dE}{dt} = -cv^2
$$

What happens depends on how large $c$ is compared with the **critical damping**:

<!-- formula: critical -->

$$
c_c = 2\sqrt{mk}
$$

We write $\gamma$ for the rate at which the motion dies away:

<!-- formula: gamma -->

$$
\gamma = \frac{c}{2m}
$$

**Underdamped**, $c < c_c$. The block still oscillates, inside a shrinking envelope, with a slightly
lower angular frequency:

<!-- formula: damped-frequency -->

$$
\omega_d = \sqrt{\omega_0^2 - \gamma^2}
$$

<!-- formula: damped-solution -->

$$
x(t) = Ae^{-\gamma t}\left(\cos\omega_d t + \frac{\gamma}{\omega_d}\sin\omega_d t\right)
$$

So each swing takes a little longer than without damping, and it still does not depend on the
amplitude:

<!-- formula: damped-period -->

$$
T_d = \frac{2\pi}{\omega_d}
$$

**Critically damped**, $c = c_c$. The block returns to equilibrium without oscillating:

<!-- formula: critical-solution -->

$$
x(t) = Ae^{-\gamma t}(1 + \gamma t)
$$

**Overdamped**, $c > c_c$. It returns without oscillating, more slowly than at critical damping.
With $\beta = \sqrt{\gamma^2 - \omega_0^2}$:

<!-- formula: overdamped-solution -->

$$
x(t) = Ae^{-\gamma t}\left(\cosh\beta t + \frac{\gamma}{\beta}\sinh\beta t\right)
$$

## Worked example

A block of mass 0.8 kg is on a spring of stiffness 30 N/m, and is released
0.15 m from equilibrium.

**Period and frequency**

$$
T_0 = 2\pi\sqrt{\frac{ 0.8 }{ 30 }} = 1.026\ \mathrm{s}
$$

The frequency is 0.975 Hz and $\omega_0$ is 6.124 radians per second.

**Speed and energy.** The block passes equilibrium at 0.919 m/s, and the energy of the
motion is 0.3375 J.

**With damping.** Take $c = 0.6\ \mathrm{kg/s}$. Critical damping is 9.80 kg/s, so
the motion is underdamped. Here $\gamma$ is 0.375 per second and $\omega_d$ is 6.112
radians per second. The period becomes 1.028 s, which is 0.19% longer, and
after one period the swing has 68.0% of its starting size.

**With a real spring.** If the spring itself has a mass of 0.12 kg and there is no damping,
the period is about 1.051 s, which is 2.5% longer than $T_0$.

The numbers shown are rounded. The calculations use the unrounded values.

## Common misconceptions

**"A bigger stretch gives a longer period."** Not for a spring that obeys Hooke's law. The extra
distance is covered at a higher speed.

**"Twice the mass gives twice the period."** The period grows with the square root of the mass. It
takes four times the mass to double it.

**"The mass cancels, as it does for a pendulum."** It does not. The spring's force does not grow
with the mass.

**"A stiffer spring makes a slower swing."** A stiffer spring pulls harder, so the period is
shorter.

**"At equilibrium the block is at rest."** It is moving fastest there. The force on it is zero.

**"At the end of a swing the block has no acceleration."** It is momentarily at rest there, but the
spring's force is at its largest.

**"Damping changes nothing but the size of the swing."** It also makes each swing take longer,
though with light damping the change is small.

**"The more damping, the faster the block settles."** Beyond critical damping it returns more slowly.
````

### Waves on a string

Source: `apps/site/src/content/en/theory/waves.md` (Markdown; formulas are LaTeX between `$` signs; numbers are the ones the page shows, computed by the engine).

````markdown
---
title: "Waves on a string: the theory"
author: "Afzaal Ahmad"
reviewer: "Afzaal Ahmad"
lastReviewed: "never"
reviewStatus: "draft, not independently reviewed"
syllabus:
  - TODO-verify-punjab
  - TODO-verify-federal
  - TODO-verify-cambridge
references:
  - "TODO-verify: a textbook section on transverse waves and the wave equation on a string."
  - "TODO-verify: a textbook section on superposition and standing waves."
  - "TODO-verify: a source for the resonances of a string fixed at both ends."
---

## The question

Pluck a stretched string. A bump runs along it, reaches the end and comes back. How fast does it go? What
does that speed depend on, and what does it not depend on? And why can a string fixed at both ends ring
only at certain frequencies?

## Assumptions

The results on this page are true only for a simple model:

- The string is uniform and perfectly flexible. A length of 1 m has the same mass, $\mu$ kilograms per
  metre, everywhere.
- The tension $T$, in newtons, is the same everywhere and does not change as the string moves.
- Every displacement is small. The string is nearly flat, with a slope much smaller than 1, and each point
  moves only up and down.
- Gravity does not bend the string, and nothing damps the waves.
- A fixed end does not move at all.

## Derivation

Write $x$ for the position along the string, $y(x, t)$ for how far the string is displaced sideways at
that place and time, and $\mu$ and $T$ as above.

### 1. The equation of motion of the string

Take a short piece of string of length $\mathrm{d}x$. The tension pulls on its two ends at slightly
different angles. For a nearly flat string, the sideways parts of the two pulls add up to $T$ times
how fast the slope changes, times $\mathrm{d}x$. The piece has mass $\mu\,\mathrm{d}x$, so Newton's second
law gives:

<!-- formula: string-equation -->

$$
\mu\,\frac{\partial^2 y}{\partial t^2} = T\,\frac{\partial^2 y}{\partial x^2}
$$

### 2. The wave equation and the wave speed

Dividing by $\mu$ and writing $v$ for the combination $\sqrt{T/\mu}$ gives the **wave equation**:

<!-- formula: wave-equation -->

$$
\frac{\partial^2 y}{\partial t^2} = v^2\,\frac{\partial^2 y}{\partial x^2}
$$

<!-- formula: speed -->

$$
v = \sqrt{\frac{T}{\mu}}
$$

The speed depends on the string only. A larger tension pulls the string back faster, so the wave goes
faster. A heavier string is harder to move, so the wave goes slower. The amplitude and the frequency do
not appear.

### 3. A travelling wave

A wave that keeps its shape and moves towards $+x$ is:

<!-- formula: travelling -->

$$
y(x, t) = A\sin(kx - \omega t)
$$

Here $A$ is the amplitude. The wave number $k$ and the angular frequency $\omega$ are tied to the
wavelength $\lambda$ and the frequency $f$:

<!-- formula: wavenumber -->

$$
k = \frac{2\pi}{\lambda} \qquad \omega = 2\pi f
$$

Differentiating twice, $\partial^2 y/\partial t^2 = -\omega^2 y$ and $\partial^2 y/\partial x^2 = -k^2 y$. The
wave equation is satisfied at every place and time exactly when $\omega = vk$, that is:

<!-- formula: omega-k -->

$$
v = \frac{\omega}{k} = f\lambda
$$

So at a fixed tension, doubling the frequency halves the wavelength and leaves the speed unchanged:

<!-- formula: wavelength -->

$$
\lambda = \frac{v}{f}
$$

### 4. The wave moves, the string does not

Each point of the string moves only up and down. Its sideways velocity is:

<!-- formula: transverse-velocity -->

$$
\frac{\partial y}{\partial t} = -A\omega\cos(kx - \omega t)
$$

so the greatest speed of a point of the string is:

<!-- formula: transverse-speed -->

$$
v_{\text{point}} = A\omega
$$

This depends on the amplitude and the frequency. It is not the wave speed $v$. With the small
displacements assumed here, $A\omega$ is much smaller than $v$.

### 5. Two waves make a standing wave

Add two waves of the same amplitude and frequency, one going each way:

<!-- formula: superposition -->

$$
A\sin(kx - \omega t) + A\sin(kx + \omega t) = 2A\sin(kx)\cos(\omega t)
$$

The result does not travel. Every point oscillates as $\cos\omega t$, with its own amplitude
$2A\,|\sin kx|$. The places where the string never moves are the **nodes**, and they are half a wavelength
apart:

<!-- formula: nodes -->

$$
x = j\,\frac{\lambda}{2} \qquad j = 0, 1, 2, \dots
$$

Halfway between them are the **antinodes**, where the motion is largest:

<!-- formula: antinodes -->

$$
x = (2j + 1)\,\frac{\lambda}{4} \qquad j = 0, 1, 2, \dots
$$

### 6. A string fixed at both ends

Fix the string at $x = 0$ and $x = L$, so that $y$ is zero there at all times. The shape $\sin kx$ is zero
at $x = 0$. It is zero at $x = L$ only if $\sin kL = 0$:

<!-- formula: fixed-wavenumber -->

$$
k_n = \frac{n\pi}{L} \qquad n = 1, 2, 3, \dots
$$

So $n$ half wavelengths fit exactly on the string. Using $f = v/\lambda$ with $\lambda_n = 2L/n$, only these
frequencies are possible, the **harmonics**:

<!-- formula: fixed-frequency -->

$$
f_n = \frac{nv}{2L} = \frac{n}{2L}\sqrt{\frac{T}{\mu}}
$$

The string then moves as:

<!-- formula: fixed-shape -->

$$
y_n(x, t) = B\sin\!\left(\frac{n\pi x}{L}\right)\cos(2\pi f_n t)
$$

where $B$ is the amplitude of the antinodes. Harmonic $n$ has $n$ antinodes and $n + 1$ nodes, the two ends
included. The frequencies are whole-number multiples of the lowest one, $f_1$.

### 7. How to measure the mass per metre

Squaring the frequency of one harmonic gives a straight line against the tension:

<!-- formula: f-squared -->

$$
f_n^2 = \frac{n^2}{4L^2\mu}\,T
$$

Measuring $f_n$ for several tensions and plotting $f_n^2$ against $T$ gives a line through the origin. Its
slope is $n^2/(4L^2\mu)$, so the mass per metre is $\mu = n^2/(4L^2\,\text{slope})$.

## Worked example

A string of mass 0.0073 kg per metre is under a tension of 40 N.

**Wave speed.** $v = \sqrt{ 40 / 0.0073 } = 74.02\ \mathrm{m/s}$.

**A travelling wave** of frequency 50 Hz has a wavelength of 1.480 m, a wave number
of 4.244 radians per metre and an angular frequency of 314.16 radians per second. With an
amplitude of 0.005 m the greatest speed of a point of the string is 1.571 m/s, far
less than the wave speed, and the steepest slope is 0.021, which is small, as assumed.

**The same string, fixed at both ends** a distance of 1.2 m apart. The lowest frequency is
30.84 Hz, and the wavelength is 2.40 m. The third harmonic is
92.53 Hz, with a wavelength of 0.80 m. It has three antinodes and four nodes.

The numbers shown are rounded. The calculations use the unrounded values.

## Common misconceptions

**"A higher frequency makes the wave faster."** At a fixed tension the speed does not change. The
wavelength gets shorter.

**"Twice the tension gives twice the speed."** The speed grows with the square root of the tension. It takes
four times the tension to double it.

**"The wave speed is how fast the string moves."** The string moves up and down, at a speed that depends on
the amplitude and the frequency. The wave moves along the string, at a speed that depends on the string.

**"The string travels along with the wave."** The pattern travels. Each piece of string only moves
sideways and returns.

**"A standing wave is not a wave."** It is two travelling waves going opposite ways. The nodes stay still
because the two waves always cancel there.

**"A string can vibrate at any frequency it is driven at."** It can be driven at any frequency, but it
resonates strongly only at the harmonics, where whole numbers of half wavelengths fit.

**"A heavier string rings at a higher note."** A heavier string gives a lower speed and so a lower
frequency.

**"Doubling the length doubles the frequency."** It halves it: $f_1 = v/2L$.
````

### Ripple tank interference

Source: `apps/site/src/content/en/theory/ripple.md` (Markdown; formulas are LaTeX between `$` signs; numbers are the ones the page shows, computed by the engine).

````markdown
---
title: "Ripple tank interference: the theory"
author: "Afzaal Ahmad"
reviewer: "Afzaal Ahmad"
lastReviewed: "never"
reviewStatus: "draft, not independently reviewed"
syllabus:
  - TODO-verify-punjab
  - TODO-verify-federal
  - TODO-verify-cambridge
references:
  - "TODO-verify: a textbook section on water waves in a ripple tank."
  - "TODO-verify: a textbook section on superposition and two-source interference."
  - "TODO-verify: a source for how the height of a circular wave falls with distance."
---

## The question

Two small dippers touch the water side by side and vibrate together. Their circular waves cross. Along some
lines the water moves strongly, and along others it hardly moves at all. Where are those lines, and how can
they be used to measure the wavelength?

## Assumptions

The results on this page are true only for a simple model:

- There are two point sources a distance $d$ apart. They have the same frequency and vibrate in step.
- The water is wide: nothing comes back from the edges of the tank.
- The waves are small, so where they cross their heights simply add.
- All waves travel at the same speed. Real ripples change speed with depth and wavelength, and are damped.
- The height of one source's wave is taken to fall as one over the square root of the distance. This is a
  good form away from the source, not an exact solution close to it.

## Derivation

Put source 1 at $x = -d/2$ and source 2 at $x = +d/2$, both at $y = 0$.

### 1. The wave from one source

At a distance $r$ from a source, outside its small core of radius $r_0$, the height of the water is:

<!-- formula: source -->

$$
y = A\sqrt{\frac{r_0}{r}}\,\sin(kr - \omega t)
$$

The wave number $k$ and angular frequency $\omega$ are tied to the wavelength $\lambda$ and frequency $f$:

<!-- formula: wavenumber -->

$$
k = \frac{2\pi}{\lambda} \qquad \omega = 2\pi f
$$

and the crests move outwards at:

<!-- formula: speed -->

$$
v = f\lambda
$$

### 2. Two waves add

The water's height is the sum of the two, each with its own distance:

<!-- formula: superposition -->

$$
y = y_1 + y_2
$$

What happens at a point depends on the **path difference** between the two distances:

<!-- formula: path-difference -->

$$
\Delta = r_2 - r_1
$$

The waves arrive in step, and the point is **antinodal**, when:

<!-- formula: antinodal -->

$$
\Delta = m\lambda \qquad m = 0, \pm 1, \pm 2, \dots
$$

They arrive opposite, and the point is **nodal**, when:

<!-- formula: nodal -->

$$
\Delta = \left(m + \tfrac{1}{2}\right)\lambda
$$

### 3. How much the water moves

Averaged over one period, with $a_1$ and $a_2$ the two heights at the point:

<!-- formula: mean-square -->

$$
\langle y^2 \rangle = \frac{a_1^2 + a_2^2 + 2a_1 a_2 \cos k\Delta}{2}
$$

On a nodal line $\cos k\Delta = -1$, which leaves the difference of the two heights. It is small but not zero,
because the nearer source's wave is the higher one.

### 4. The shape of the lines

No point can be further from one source than from the other by more than $d$, so only these lines exist:

<!-- formula: line-limit -->

$$
|\Delta| < d
$$

Each is one branch of a hyperbola with the sources at its foci:

<!-- formula: hyperbola -->

$$
|x| = a\sqrt{1 + \frac{y^2}{b^2}} \qquad a = \frac{|\Delta|}{2} \qquad b^2 = \left(\frac{d}{2}\right)^{2} - a^2
$$

Far from the sources a line becomes nearly straight, at an angle $\theta$ from the middle line:

<!-- formula: angle -->

$$
d\sin\theta = m\lambda
$$

### 5. Measuring the wavelength

Let a measuring line run a distance $L$ in front of the sources, and let the antinodal line of order $m$
cross it at $x$, counting $m$ as positive on source 2's side. There source 1 is the further one, and:

<!-- formula: measured -->

$$
m\lambda = \sqrt{(x + d/2)^2 + L^2} - \sqrt{(x - d/2)^2 + L^2}
$$

Each reading of $x$ gives a path difference. Plotting it against $m$ gives a line through the origin whose
slope is $\lambda$. This is what the lab's Measure mode does. The lab's probe shows $r_2 - r_1$, which differs
only in sign.

A shorter formula is often quoted:

<!-- formula: school -->

$$
x \approx \frac{m\lambda L}{d}
$$

It treats $\tan\theta$ as equal to $\sin\theta$. It is good only when $\theta$ is small, and it stays wrong by
the same proportion however far away the measuring line is.

## Worked example

Two sources 12 cm apart vibrate at 2 Hz, making waves of wavelength 3.5 cm.

**Wave speed.** $v = f\lambda = 7.0\ \mathrm{cm/s}$.

**How many lines.** There are 7 antinodal and 6 nodal lines.

**One point**, 8 cm sideways and 15 cm in front of the middle: it is 20.52 cm from
source 1 and 15.13 cm from source 2. The path difference $r_2 - r_1$ is -5.39 cm, which is
-1.54 wavelengths.

**The first line beside the middle.** Far away it makes an angle of 17.0 degrees. On a line 50 cm
away it is 15.35 cm from the middle. The short formula gives 14.58 cm, which is 5.0% too low.

The numbers shown are rounded. The calculations use the unrounded values.

## Common misconceptions

**"A nodal line is completely still."** It moves very little. The two waves have slightly different heights
there, so they do not cancel exactly.

**"The two waves destroy each other."** They pass through one another. Past a nodal point each carries on as
before.

**"A higher frequency moves the lines even if the wavelength is kept."** The lines depend on $d$ and $\lambda$.
In real water a higher frequency does change the wavelength, and that moves them.

**"Moving the sources apart moves the lines apart."** It brings them closer together and makes more of them.

**"The brightest point is exactly on the antinodal line."** The height also falls with distance, so the
brightest point is a little to one side.

**"$x = m\lambda L/d$ is always right."** It holds only for small angles.
````

### Ohm's law and simple circuits

Source: `apps/site/src/content/en/theory/circuit.md` (Markdown; formulas are LaTeX between `$` signs; numbers are the ones the page shows, computed by the engine).

````markdown
---
title: "Ohm's law and simple circuits: the theory"
author: "Afzaal Ahmad"
reviewer: "Afzaal Ahmad"
lastReviewed: "never"
reviewStatus: "draft, not independently reviewed"
syllabus:
  - TODO-verify-punjab
  - TODO-verify-federal
  - TODO-verify-cambridge
references:
  - "TODO-verify: a textbook section on current electricity and Ohm's law."
  - "TODO-verify: a textbook section on resistors in series and in parallel."
  - "TODO-verify: a source for Kirchhoff's two rules."
---

## The question

A battery is joined to a resistor, and a current flows. How big is it? What changes when a second resistor is
added, one after the other or side by side? And how can the readings of a voltmeter and an ammeter be used to
find a resistance?

## Assumptions

The results on this page are true only for a simple model:

- The source is **ideal**: its voltage $V$ stays the same whatever current it supplies. A real battery has some
  resistance of its own, so its terminal voltage falls a little as the current rises.
- Every resistor is **ohmic**: its resistance $R$ is fixed. A real resistor warms up and its resistance changes a
  little. A lamp or a diode is not ohmic at all.
- The wires and the ammeter have no resistance, and the voltmeter takes no current.
- The circuit has settled: nothing changes with time. Current is the conventional current, from the positive
  terminal round to the negative one.

## Derivation

### 1. One resistor

The voltage across an ohmic resistor and the current through it are proportional:

<!-- formula: ohm -->

$$
V = IR \qquad\text{so}\qquad I = \frac{V}{R}
$$

A graph of $I$ against $V$ is a straight line through the origin, and its slope is $1/R$. This is a statement
about the resistor, not a law of nature: it fails whenever the resistance changes with the current.

The resistor turns electrical energy into heat at the rate:

<!-- formula: power -->

$$
P = VI = I^2 R = \frac{V^2}{R}
$$

### 2. Two resistors in series

In series the resistors follow one another with no branch between them. Charge cannot pile up in a wire, so the
same current passes through both:

<!-- formula: series-current -->

$$
I = I_1 = I_2
$$

The voltages add up to the source's, which is Kirchhoff's loop rule:

<!-- formula: series-voltage -->

$$
V = V_1 + V_2
$$

Dividing by the current, with $V_1 = IR_1$ and $V_2 = IR_2$, gives the total resistance:

<!-- formula: series-resistance -->

$$
R = R_1 + R_2
$$

The source's voltage is shared in proportion to the resistances:

<!-- formula: series-divider -->

$$
V_1 = V\,\frac{R_1}{R_1 + R_2}
$$

### 3. Two resistors in parallel

In parallel each resistor is joined straight across the source, so both have the whole voltage:

<!-- formula: parallel-voltage -->

$$
V = V_1 = V_2
$$

The currents add up to the source's, which is Kirchhoff's junction rule:

<!-- formula: parallel-current -->

$$
I = I_1 + I_2
$$

Dividing by the voltage, with $I_1 = V/R_1$ and $I_2 = V/R_2$, gives the total resistance:

<!-- formula: parallel-resistance -->

$$
\frac{1}{R} = \frac{1}{R_1} + \frac{1}{R_2} \qquad\text{so}\qquad R = \frac{R_1 R_2}{R_1 + R_2}
$$

This is always less than the smaller of the two. The current divides in the inverse proportion to the
resistances:

<!-- formula: parallel-divider -->

$$
I_1 = I\,\frac{R_2}{R_1 + R_2}
$$

### 4. Where the energy goes

The source delivers $VI$. In both layouts this equals the sum of the powers in the resistors:

<!-- formula: energy -->

$$
VI = P_1 + P_2
$$

This is conservation of energy. In series, with the same current, the larger resistance has the larger power
($P = I^2R$). In parallel, with the same voltage, the smaller resistance has the larger power ($P = V^2/R$).

### 5. Measuring a resistance

Set the source to several voltages and read the voltmeter and the ammeter each time. Plot the current against
the voltage. Ohm's law makes it a straight line through the origin, so:

<!-- formula: measure -->

$$
R = \frac{1}{\text{slope}}
$$

This is what the lab's Measure mode does. The ammeter is the less exact meter, so the current goes on the
vertical axis, where an error in a reading does not pull the slope off.

## Worked example

A 9 V source is joined to resistors of 47 Ω and 68 Ω.

**Only the first.** $I = V/R_1 = 0.191\ \mathrm{A}$, and $P = VI = 1.72\ \mathrm{W}$.

**In series.** The total resistance is 115 Ω, so $I = 0.0783\ \mathrm{A}$ through both. The
voltages are 3.68 V and 5.32 V, which add up to 9 V. The powers are
0.288 W and 0.416 W, and the source delivers 0.704 W.

**In parallel.** The total resistance is 27.79 Ω. The currents are 0.191 A and
0.132 A, which add up to 0.324 A, and the source delivers 2.91 W.

The numbers shown are rounded. The calculations use the unrounded values.

## Common misconceptions

**"A resistor uses up the current."** The same current leaves a resistor as enters it. What is used up is
energy: each charge gives some of its energy to the resistor as heat.

**"Adding a resistor always raises the total resistance."** Only in series. A second resistor in parallel gives
the current another path, and the total goes down, below either resistor.

**"The source supplies a fixed current."** An ideal source fixes the voltage. The current is whatever the
circuit lets through, $V/R$.

**"In series the bigger resistor gets less of the voltage."** It gets more, in proportion to its resistance.

**"Ohm's law holds for every component."** It holds for an ohmic resistor. A lamp's resistance rises as it heats, so
its graph is not a straight line.
````
