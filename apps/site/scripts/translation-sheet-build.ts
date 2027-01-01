// Builds the translator's files in docs/translation/: one row for every message the Urdu pages show, and a
// glossary. The English is read from the catalogs, so it cannot drift from the site; where a message appears,
// what its placeholders mean and what to watch for are written here. No translation is written here or anywhere
// else in the repository. Regenerate with `pnpm translation-sheet`; `test/translation-sheet.test.ts` fails if a
// committed file is out of date, a message has no place, or a placeholder has no explanation.
import { catalogEntries } from "./review-packet-build";

type Rule<T> = readonly [pattern: RegExp, value: T];

interface Part {
  /** The catalog file, and the first half of a row's ID: two catalogs may use one key for different text. */
  catalog: string;
  part: string;
  /** The keys to take; all of them by default. */
  only?: RegExp;
  /** Keys the Urdu pages never show. */
  skip?: RegExp;
  /** Where each message appears. The first match counts, and every message must have one. */
  where: readonly Rule<string>[];
}

const BUTTON = "Button";
const SCREEN_READER = "Spoken by screen readers only, not visible";

/** In the order a translator should work: short interface words first, long texts last. */
export const PARTS: readonly Part[] = [
  {
    catalog: "common",
    part: "Both labs: shared text",
    where: [
      [/^app\.title/, "The product's name: browser tab, home-screen icon, links"],
      [/^nav\.theory/, "Link from a lab, and from its card on the home page, to its theory page"],
      [/^lab\.loading/, "Shown for a moment while a lab loads"],
      [/^lab\.versionWarning/, "Warning above the lab when a shared link is old"],
      [/^lab\.lockedByTeacher/, "Note beside a value the student cannot change"],
      [/^projector\.enter/, `${BUTTON} above the lab: opens the large view for a classroom projector`],
      [/^projector\.exit/, `${BUTTON} in the projector view`],
      [/^mode\.legend/, "Heading of the group of mode choices"],
      [/^mode\./, "Mode choice in a lab, and a tag on the home page card"],
      [/^section\./, `Name of a part of the lab page. ${SCREEN_READER}`],
      [/^tabs\.label/, `Name of the row of tabs on a phone. ${SCREEN_READER}`],
      [/^tabs\./, "Tab on a phone: three tabs share the width of the screen"],
      [/^playback\.(speed)/, "Label of the menu that slows down or speeds up the animation"],
      [/^playback\.rate/, "Item in the playback speed menu"],
      [/^playback\.timeline/, "Label of the slider that moves through the run"],
      [/^playback\./, `${BUTTON} under the scene`],
      [/^graph\.axis/, "Graph axis and table heading"],
      [/^graph\.\w+Toggle$|^graph\.(table|graph)Toggle$/, `${BUTTON} beside a graph: switches between graph and table`],
      [/^graph\.(table|graph)ToggleFor/, `The same button, naming the graph. ${SCREEN_READER}`],
      [/^unit\./, "A result with its unit"],
    ],
  },
  {
    catalog: "en",
    part: "Projectile lab",
    where: [
      [/^projectile\.title/, "Title of the lab page and of its home page card"],
      [/^lab\.fixedValues/, "Line in the Controls panel: the values that are fixed in Guided mode"],
      [/^lab\.compare/, "Checkbox in the Controls panel"],
      [/^lab\.challenges/, `${BUTTON} under the scene: opens the list of challenges`],
      [/^lab\.aiming/, "Shown in place of the results before the ball is launched"],
      [/^mode\./, "Mode choice in the lab, and a tag on the home page card"],
      [/^param\./, "Label of a slider and number box; also used inside sentences in the challenges"],
      [/^playback\.state/, "Line that changes while the ball moves"],
      [/^scene\.(label|aiming)/, `Describes the picture. ${SCREEN_READER}`],
      [/^scene\.velocity/, "Label on the picture, beside the launch arrow"],
      [/^results\.summary/, "Sentence under the three results"],
      [/^results\./, "Small label over a result: three stand side by side on a phone"],
      [/^graph\.(yx|xt|yt|vt)/, "Graph title, and the button that chooses the graph"],
      [/^graph\.axis/, "Graph axis"],
      [/^graph\.series/, "Name of a line in the graph's key, and table heading"],
    ],
  },
  {
    catalog: "pendulum",
    part: "Pendulum lab",
    // Shown only with ?debug=1, to developers.
    skip: /^debug\./,
    where: [
      [/^pendulum\.title/, "Title of the lab page and of its home page card"],
      [/^mode\./, "Mode choice in the lab, and a tag on the home page card"],
      [/^param\./, "Label of a slider and number box"],
      [/^controls\.fixed/, "Line in the Controls panel: the values that are fixed in Guided mode"],
      [/^controls\.solver/, "Label of a menu in Advanced mode"],
      [/^controls\.stepRaised/, "Note in Advanced mode when the program uses a larger time step than the one chosen"],
      [/^solver\./, "Item in the Solver menu, and part of sentences about energy"],
      [/^series\./, "Name of a line in the key of the picture and the graph"],
      [/^prediction\.start/, `${BUTTON} under the scene: opens a question`],
      [/^prediction\.locked/, "Shown in place of results and graphs while a question is open"],
      [/^graph\.press/, "Shown in place of the graph before Play"],
      [/^scene\.label/, `Describes the picture. ${SCREEN_READER}`],
      [/^scene\.length/, "Label on the picture"],
      [/^playback\.state/, "Line that changes while the pendulum swings"],
      [/^results\.(exact|small|difference)/, "Small label over a result: three stand side by side on a phone"],
      [/^results\.tiny/, "Put in place of a percentage in the energy sentence"],
      [/^results\./, "Sentence under the results"],
      [/^unit\./, "A result with its unit"],
      [/^graph\.(theta|energy)$/, "Graph title, and the button that chooses the graph"],
      [/^graph\.axis/, "Graph axis, and table heading"],
      [/^graph\.column/, "Table heading"],
      [/^graph\.energy/, "Note under the graphs in Advanced mode"],
    ],
  },
  {
    catalog: "projector",
    part: "Projector view (both labs)",
    where: [
      [/^projector\.(label|params|shortcuts)/, `Name of a part of the view. ${SCREEN_READER}`],
      [/^projector\.space/, "Name of the space bar, drawn as a key in the list of shortcuts"],
      [/^projector\.key/, "What a key does, in the list of shortcuts. The key itself is drawn before the text"],
    ],
  },
  {
    catalog: "measure",
    part: "Projectile lab: Measure mode",
    where: [
      [/^settings\.title/, "Heading"],
      [/^settings\.(noise|mystery)/, "Checkbox in Settings"],
      [/^settings\.newSet/, `${BUTTON} in Settings`],
      [/^settings\./, "Line in Settings"],
      [/^instrument\.title/, "Heading"],
      [/^instrument\.(g|speed)/, "Instructions, for the task chosen"],
      [/^instrument\.height/, "Label of a slider and number box"],
      [/^instrument\.slider/, `Name of the slider. ${SCREEN_READER}`],
      [/^instrument\.limits/, "Hint under the number box"],
      [/^instrument\.take/, `${BUTTON}: makes one measurement`],
      [/^instrument\.last/, "Line that shows the newest reading"],
      [/^instrument\.hidden/, "Note under the instruments"],
      [/^task\.legend/, "Heading of the group of two tasks"],
      [/^task\.(g|speed)$/, "Task choice"],
      [/^task\.stepsTitle|^why\.title/, "Heading"],
      [/^task\./, "Step in the list “What to do”"],
      [/^why\./, "Paragraph under “Which values are shown and why”"],
      [/^table\.title/, "Heading over the table of readings"],
      [/^table\.empty/, "Shown in place of an empty table"],
      [/^table\.deleteTrial/, `The ✕ button in a row. ${SCREEN_READER}`],
      [/^table\.delete$/, "Heading of the column of ✕ buttons"],
      [/^table\./, `${BUTTON} under the table`],
      [/^repeats\.title/, "Heading over a table"],
      [/^repeats\.none/, "Table cell, when there is only one reading at a height"],
      [/^repeats\./, "Table heading"],
      [/^fit\.title/, "Heading"],
      [/^fit\.graph/, "Graph title"],
      [/^fit\.axis/, "Graph axis, and table heading"],
      [/^fit\.legend/, "Key under the graph. Both parts stand on one line, joined by “; ”"],
      [/^fit\.(tableToggle)/, `${BUTTON} over the graph: switches between graph and table`],
      [/^fit\.column/, "Table heading"],
      [/^fit\.run/, `${BUTTON} over the graph`],
      [/^fit\.problem/, "Message shown in place of a fitted line"],
      [/^fit\./, "Result of the fit, shown with the graph"],
      [/^reveal\.button/, `${BUTTON} under the graph: shows the values that were hidden`],
      [/^reveal\.needsFit/, "Note beside that button while it cannot be used"],
      [/^reveal\.title/, "Heading"],
      [/^reveal\.true/, "Table heading"],
      [/^reveal\./, "Line under “True values”"],
      [/^tabs\.label/, `Name of the row of tabs on a phone. ${SCREEN_READER}`],
      [/^tabs\./, "Tab on a phone: three tabs share the width of the screen"],
      [/^csv\.column/, "Column heading in the table on screen and in the CSV file"],
      [/^csv\./, "Line at the top of the CSV file (a spreadsheet file the student downloads)"],
    ],
  },
  {
    catalog: "pendulum-measure",
    part: "Pendulum lab: Measure mode",
    where: [
      [/^tabs\.label/, `Name of the row of tabs on a phone. ${SCREEN_READER}`],
      [/^tabs\./, "Tab on a phone: three tabs share the width of the screen"],
      [/^instrument\.title/, "Heading: the task of this mode"],
      [/^instrument\.intro/, "Instructions under that heading"],
      [/^instrument\.(length|amplitude|oscillations)$/, "Label of a slider and number box"],
      [/^instrument\.\w+Slider/, `Name of the slider. ${SCREEN_READER}`],
      [/^instrument\.amplitudeFixed/, "Note shown while the amplitude cannot be changed"],
      [/^instrument\.limits/, "Hint under the number boxes"],
      [/^instrument\.take/, `${BUTTON}: makes one measurement`],
      [/^instrument\.last/, "Line that shows the newest reading"],
      [/^(task\.stepsTitle|why\.title|settings\.title|fit\.title|reveal\.title)/, "Heading"],
      [/^task\./, "Step in the list “What to do”"],
      [/^why\./, "Paragraph under “Which values are shown and why”"],
      [/^settings\.(noise|mystery)/, "Checkbox in Settings"],
      [/^settings\.newSet/, `${BUTTON} in Settings`],
      [/^settings\./, "Line in Settings"],
      [/^table\.title/, "Heading over the table of readings"],
      [/^table\.empty/, "Shown in place of an empty table"],
      [/^table\.periodSquared/, "Table heading on screen"],
      [/^table\.previous/, "Note under the table when there are two sets of readings"],
      [/^table\.deleteTrial/, `The ✕ button in a row. ${SCREEN_READER}`],
      [/^table\.delete$/, "Heading of the column of ✕ buttons"],
      [/^table\./, `${BUTTON} under the table`],
      [/^fit\.graph/, "Graph title"],
      [/^fit\.run/, `${BUTTON} over the graph`],
      [/^fit\.repeat/, `${BUTTON} under the graph: starts a second set of readings`],
      [/^fit\.tableToggle/, `${BUTTON} over the graph: switches between graph and table`],
      [/^fit\.axis/, "Graph axis, and table heading"],
      [/^fit\.column/, "Table heading"],
      [/^fit\.legend/, "Key under the graph"],
      [/^fit\.problem/, "Message shown in place of a fitted line"],
      [/^fit\./, "Result of the fit, shown with the graph"],
      [/^reveal\.button/, `${BUTTON} under the graph: shows the values that were hidden`],
      [/^reveal\.needsFit/, "Note beside that button while it cannot be used"],
      [/^reveal\.(above|below)/, "Goes into the sentence “At θ₀ = … your g = … is …% {side} the true value”"],
      [/^reveal\./, "Sentence under “True values”"],
      [/^csv\.column\.periodSquared/, "Column heading in the CSV file"],
      [/^csv\.column/, "Column heading in the table on screen and in the CSV file"],
      [/^csv\./, "Line at the top of the CSV file (a spreadsheet file the student downloads)"],
    ],
  },
  {
    catalog: "challenges",
    part: "Projectile lab: challenges",
    where: [
      [/^challenge\.(title)/, "Heading of the list of challenges"],
      [/^challenge\.choose/, "Line over the list"],
      [/^challenge\.(change|fixed)/, "Line under a challenge's goal"],
      [/^challenge\.(range|value)/, "One item of the lists “You can change” and “Fixed”"],
      [/^challenge\.separator/, "Put between the items of those lists"],
      [/^challenge\.how/, "Instructions under a challenge's goal"],
      [/^challenge\.(notYet|success)/, "First words of the verdict after a try, before the result sentence"],
      [/^challenge\./, BUTTON],
      [/\.title$/, "Name of a challenge: button in the list, then heading"],
      [/\.goal$/, "What the student must do"],
      [/./, "Result sentence after a try"],
    ],
  },
  {
    catalog: "prediction",
    part: "Projectile lab: prediction questions",
    where: [
      [/^prediction\.title/, "Heading of the question card"],
      [/^prediction\.(start|commit|close|next)/, BUTTON],
      [/^prediction\.why/, "Heading the student taps to open the explanation"],
      [/^prediction\.locked/, "Shown in place of the results while a question is open"],
      [/^prediction\.sceneLabel/, `Describes the picture while a question is open. ${SCREEN_READER}`],
      [/^prediction\.number/, "Label of the box for a number answer"],
      [/^prediction\.tolerance/, "Hint under that box, before the student answers"],
      [/^prediction\.metres/, "The student's number answer, or the right one"],
      [/^prediction\./, "Line on the question card after the student answers"],
      [/\.question$/, "Question"],
      [/\.evidence$/, "What the run showed, after the student answers"],
      [/\.explanation$/, "Explanation, after the student answers"],
      [/./, "Answer choice"],
    ],
  },
  {
    catalog: "pendulum-prediction",
    part: "Pendulum lab: prediction questions",
    where: [
      [/^prediction\.title/, "Heading of the question card"],
      [/^prediction\.(commit|close|next)/, BUTTON],
      [/^prediction\.why/, "Heading the student taps to open the explanation"],
      [/^prediction\.number/, "Label of the box for a number answer"],
      [/^prediction\.tolerance/, "Hint under that box, before the student answers"],
      [/^prediction\.percent/, "The student's number answer, or the right one"],
      [/^prediction\./, "Line on the question card after the student answers"],
      [/\.question$/, "Question"],
      [/\.evidence$/, "What the run showed, after the student answers"],
      [/\.explanation$/, "Explanation, after the student answers"],
      [/./, "Answer choice"],
    ],
  },
  {
    catalog: "site",
    part: "Every page: header and offline page",
    // The 404 page and the embedded labs are English in every build.
    skip: /^(notfound|embed)\./,
    where: [
      [/^site\.description/, "Under the title of the home page, and in search results"],
      [/^site\.title/, "Title in the browser tab"],
      [/^site\.language/, `Name of the list of languages. ${SCREEN_READER}`],
      [/^nav\.label/, `Name of the menu at the top. ${SCREEN_READER}`],
      [/^nav\./, "Link in the menu at the top of every page"],
      [/^offline\.title/, "Heading of the page shown without a connection"],
      [/^offline\.body/, "Text of that page, over a list of links"],
    ],
  },
  {
    catalog: "home",
    part: "Home page",
    where: [
      [/^home\.\w*[eE]yebrow/, "Small label over a heading"],
      [/^home\.tagline/, "Main heading of the home page"],
      [/^home\.open/, `${BUTTON}: opens a lab`],
      [/^home\.fact/, "Short fact beside an icon"],
      [/^home\.\w+Title/, "Heading"],
      [/^home\.step\dBody/, "One line under a step's name"],
      [/^home\.step\d/, "Name of a step: four stand in a row"],
      [/^home\.labsBody/, "Line under the heading over the lab cards"],
      [/^home\.\w+Subject/, "Small label on a lab's card: the branch of physics"],
      [/^home\.\w+Blurb/, "Text on a lab's card"],
      [/^home\.modes/, `Name of the list of tags on a card. ${SCREEN_READER}`],
      [/^home\.teach/, "Line beside an icon, for teachers"],
    ],
  },
  {
    catalog: "teacher",
    part: "Home page",
    // The teachers' page itself stays in English; the home page shows its title.
    only: /^teacher\.title$/,
    where: [[/./, `${BUTTON} in the part for teachers: opens the teachers' page, which is in English`]],
  },
  ...(
    [
      ["spring-mass", /^(springMass\.title|mode\.(advanced|measure))$/],
      ["waves", /^(waves\.title|mode\.\w+)$/],
      ["ripple", /^(ripple\.title|mode\.\w+)$/],
      ["circuit", /^(circuit\.title|mode\.\w+)$/],
    ] as const
  ).map(([catalog, only]) => ({
    catalog,
    part: "Home page: cards of the labs that stay in English",
    only,
    where: [
      [/title$/, "Title of the lab's card"],
      [/^mode\./, "Tag on the lab's card: one of its modes"],
    ] as const,
  })),
  {
    catalog: "theory",
    part: "Theory pages: text around the article",
    // Links at the end of theory pages that stay in English.
    skip: /^theory\.to(Spring|Waves|Ripple|Circuit)Lab$/,
    where: [
      [/^theory\.draftBanner/, "Notice at the top of a theory page"],
      [/^theory\.(author|reviewer|reviewStatus|lastReviewed)/, "Label in the list of facts about the page"],
      [/^theory\.(syllabus|references)$/, "Heading at the end of the page"],
      [/^theory\.syllabusTag/, "One line under “Syllabus tags”"],
      [/^theory\.license/, "Last line of the page"],
      [/^theory\.to\w*Lab/, "Link button to the lab"],
      [/^theory\.table\.caption/, "Title of the table on the pendulum page"],
      [/^theory\.table/, "Heading in that table"],
      [/^theory\.\w+Link/, "Link on a lab's home page card"],
      [/^theory\.breadcrumb/, `Name of the path at the top (PhysicsLab / lab / Theory). ${SCREEN_READER}`],
      [/^theory\.crumb/, "Last item of the path at the top"],
      [/^theory\.onThisPage/, "Heading of the list of sections"],
      [/^theory\.tryIt$/, "Heading of the box at the end"],
      [/^theory\.tryItBody/, "Line in the box at the end"],
    ],
  },
  {
    catalog: "about",
    part: "Footer and About page",
    where: [
      [/^footer\.label/, `Name of the footer. ${SCREEN_READER}`],
      [/^footer\.(about|repository)/, "Link at the bottom of every page"],
      [/^footer\./, "Line at the bottom of every page"],
      [/^about\.title/, "Title of the About page"],
      [/\.h$/, "Heading on the About page"],
      [/^about\.contribute\.(guide|issues)/, "Link on the About page"],
      [/./, "Paragraph or list item on the About page"],
    ],
  },
];

/** A placeholder's meaning and a value it might hold. A key's own entry ("catalog:key:name") wins. */
const PLACEHOLDERS: Readonly<Record<string, readonly [meaning: string, example: string]>> = {
  after: ["the value after the change", "254.84"],
  amplitude: ["the amplitude, in degrees", "10"],
  amplitudeDeg: ["the amplitude, in degrees", "30"],
  angle: ["the launch angle, in degrees", "20"],
  answer: ["an answer: one of the choices, or a number with its unit", "It stays the same"],
  app: ["the product's name", "PhysicsLab"],
  before: ["the value before the change", "1.42"],
  best: ["the best angle, in degrees", "41.1"],
  bestRange: ["the longest range, in metres", "73.0"],
  board: ["the examination board", "Punjab"],
  chapter: ["a chapter number", "3"],
  chosen: ["the time step the student chose, in milliseconds", "1"],
  class: ["a class (school year)", "11"],
  end: ["the energy change, as a percentage", "+0.002%"],
  exact: ["the exact period, in seconds", "2.153"],
  flightTimeS: ["the flight time, in seconds", "3.6"],
  graph: ["the title of the graph", "Height against time"],
  gravityMps2: ["gravity, in m/s²", "9.81"],
  height: ["a height, in metres", "20"],
  heightM: ["the launch height, in metres", "0"],
  impactAngleDeg: ["the angle at landing, in degrees", "45.0"],
  impactSpeedMps: ["the speed at landing, in m/s", "25.0"],
  intercept: ["where the fitted line meets the vertical axis", "0.012"],
  interceptSe: ["the uncertainty of the intercept", "0.030"],
  large: ["the period for the large swing, in seconds", "2.153"],
  largest: ["the largest energy change, as a percentage", "0.003%"],
  least: ["the least possible speed, in m/s", "19.81"],
  length: ["the length, in metres", "0.800"],
  lengthM: ["the length, in metres", "1.00"],
  list: ["a list of parameter names with values", "Gravity (m/s²) 9.81; Launch height (m) 0"],
  longer: ["how much longer the period is, in percent", "7.3"],
  low: ["how much too low g comes out, in percent", "13.2"],
  max: ["the largest value allowed", "100"],
  maxA: ["the largest amplitude, in degrees", "60"],
  maxHeightM: ["the greatest height, in metres", "15.9"],
  maxL: ["the greatest length, in metres", "3"],
  maxN: ["the largest number of oscillations", "20"],
  min: ["the smallest value allowed", "5"],
  minA: ["the smallest amplitude, in degrees", "5"],
  minL: ["the smallest length, in metres", "0.1"],
  minN: ["the smallest number of oscillations", "1"],
  n: ["a whole number", "10"],
  name: ["the label of a parameter, from the lab's text", "Speed (m/s)"],
  outcome: ["a learning outcome number", "2"],
  page: ["the title of the page", "Simple pendulum"],
  percent: ["a percentage, without the % sign", "7.3"],
  periods: ["how many periods the run lasts", "10"],
  r2: ["R², a number from 0 to 1", "0.998"],
  range: ["the range, in metres", "63.7"],
  rangeM: ["the range, in metres", "63.7"],
  rate: ["how many times normal speed", "0.5"],
  ratio: ["the exact period divided by the small-angle period", "1.0732"],
  resolution: ["the smallest step the instrument shows", "0.01"],
  seed: ["a number that names the set of readings", "4242"],
  side: ["“above” or “below”: the two rows that follow", "above"],
  sigma: ["the usual size of the timing error, in seconds", "0.2"],
  slack: ["how far above the least speed is allowed, in m/s", "0.5"],
  slope: ["the slope of the fitted line", "0.204"],
  slopeSe: ["the uncertainty of the slope", "0.003"],
  small: ["the small-angle period, in seconds", "2.006"],
  smallDeg: ["the angle from the small-angle formula, in degrees", "-12.4"],
  solver: ["the name of the solver, from the Solver menu", "RK4"],
  speed: ["the launch speed, in m/s", "20"],
  speedMps: ["the launch speed, in m/s", "25.0"],
  target: ["the distance or height to reach, in metres", "40"],
  tape: ["the smallest step on the tape, in metres", "0.01"],
  thetaDeg: ["the angle, in degrees", "-12.1"],
  time: ["the time, in seconds", "2.02"],
  timeS: ["the time, in seconds", "1.00"],
  tolerance: ["how close counts as right", "1"],
  total: ["the time for all the oscillations, in seconds", "17.94"],
  trial: ["the number of the reading", "3"],
  twoSigma: ["twice the usual timing error, in seconds", "0.4"],
  uncertainty: ["the uncertainty of the result", "0.14"],
  used: ["the time step the program uses, in milliseconds", "2"],
  value: ["a number", "9.81"],
  xM: ["the distance along the ground, in metres", "17.7"],
  yM: ["the height, in metres", "12.8"],
  "common:unit.metres:value": ["a length, in metres", "63.7"],
  "common:unit.seconds:value": ["a time, in seconds", "3.6"],
  "pendulum:unit.percent:value": ["a percentage", "7.3"],
  "prediction:prediction.metres:value": ["a distance, in metres", "90"],
  "pendulum-prediction:prediction.percent:value": ["a percentage", "7"],
  "measure:fit.g:value": ["the value of g found", "9.81"],
  "measure:fit.speed:slope": ["the slope of the fitted line", "0.0833"],
  "measure:fit.speed:slopeSe": ["the uncertainty of the slope", "0.0010"],
  "measure:fit.speed:value": ["the launch speed found", "12.0"],
  "measure:reveal.speed:value": ["the true launch speed", "12.0"],
  "measure:instrument.last:range": ["the range, in metres", "24.23"],
  "pendulum-measure:fit.result:slope": ["the slope of the fitted line", "4.024"],
  "pendulum-measure:fit.result:slopeSe": ["the uncertainty of the slope", "0.059"],
  "pendulum-measure:fit.previous:slope": ["the slope of the fitted line", "4.024"],
  "pendulum-measure:fit.previous:slopeSe": ["the uncertainty of the slope", "0.059"],
  "pendulum-measure:csv.ruler:resolution": ["the smallest step on the ruler, in metres", "0.001"],
  "pendulum-measure:reveal.set:amplitude": ["the amplitude, in degrees", "60"],
  "pendulum-measure:reveal.set:value": ["the value of g the student found", "8.52"],
  "pendulum-measure:reveal.set:uncertainty": ["its uncertainty", "0.12"],
  "pendulum-measure:reveal.set:percent": ["a percentage, without the % sign", "13.1"],
  "pendulum-measure:reveal.set:side": ["“above” or “below”: the two rows that follow", "below"],
  "pendulum-measure:reveal.modelWrong:amplitude": ["the amplitude, in degrees", "60"],
  "pendulum-measure:reveal.why:amplitude": ["the amplitude, in degrees", "60"],
  "challenges:challenge.change:list": ["a list of parameter names with the values allowed", "Speed (m/s) 10 to 30; Angle (degrees) 5 to 85"],
  "challenges:challenge.range:min": ["the smallest value allowed", "10"],
  "challenges:challenge.range:max": ["the largest value allowed", "30"],
  "challenges:target.result:range": ["where the ball landed, in metres", "37.2"],
  "challenges:cliff.goal:height": ["the height of the cliff, in metres", "10"],
  "challenges:cliff.goal:speed": ["the launch speed, in m/s", "25"],
  "challenges:cliff.goal:tolerance": ["how close counts as right, in degrees", "2"],
  "challenges:cliff.miss:range": ["the range, in metres", "59.8"],
  "challenges:cliff.hit:angle": ["the angle the student chose, in degrees", "42"],
  "challenges:cliff.hit:range": ["the range, in metres", "73.0"],
  "challenges:height.goal:target": ["the height to reach, in metres", "20"],
  "challenges:height.goal:tolerance": ["how close counts as right, in metres", "0.5"],
  "challenges:height.miss:height": ["the height reached, in metres", "12.4"],
  "prediction:prediction.tolerance:tolerance": ["how close counts as right, in metres", "5"],
  "prediction:angle.evidence:angle": ["the launch angle, in degrees", "45"],
  "prediction:guess.evidence:range": ["the range, in metres", "90.35"],
  "challenges:challenge.value:name": ["the label of a parameter, from the lab's text", "Gravity (m/s²)"],
  "challenges:challenge.value:value": ["the value", "9.81"],
  "pendulum-measure:instrument.take:n": ["how many oscillations to time", "10"],
  "pendulum-measure:instrument.last:n": ["how many oscillations were timed", "10"],
  "pendulum-measure:table.previous:n": ["how many readings", "8"],
  "pendulum-measure:fit.rest:n": ["how many readings", "8"],
  "measure:fit.rest.g:n": ["how many readings", "15"],
  "measure:fit.rest.speed:n": ["how many readings", "15"],
  "prediction:speed.evidence:before": ["the range before, in metres", "22.94"],
  "prediction:speed.evidence:after": ["the range after, in metres", "91.74"],
  "pendulum-prediction:length.evidence:before": ["the period before, in seconds", "1.42"],
  "pendulum-prediction:length.evidence:after": ["the period after, in seconds", "2.84"],
  "pendulum-prediction:percent.evidence:small": ["the period for the small swing, in seconds", "2.007"],
};

const WHOLE = "These words are put into another sentence. ";
/** What to watch for. Every note that matches is shown. Patterns are tested on "catalog:key". */
const NOTES: readonly Rule<string>[] = [
  [/^common:app\.title$/, "A name: keep it in Latin letters unless the owner decides otherwise."],
  [/:tabs\.(?!label)/, "Keep it short: one word if possible."],
  [/^(en|pendulum):results\.(range|flightTime|maxHeight|exact|small|difference)$/, "Keep it short: it has about a third of a phone's width."],
  [/^common:mode\.guided|^common:mode\.free/, "Guided: few choices, with help. Free: the student sets every value. Not “free of charge”."],
  [/:mode\.advanced$/, "More settings, for older students."],
  [/:mode\.measure$/, "The student takes readings with instruments."],
  [/^common:playback\.play$/, "Starts the animation. Not “play a game”."],
  [/^common:playback\.reset$/, "Puts the run back to its start. Does not erase anything."],
  [/^common:playback\.launch$/, "Launches the ball."],
  [/^common:section\.scene$/, "The picture in which the experiment moves."],
  [/^common:tabs\.data$/, "The table of numbers."],
  [/^(en|pendulum):param\./, "Keep the unit in brackets in Latin letters; translate “degrees”, “per second” and “periods”."],
  [/^en:results\.(range|summary)$|^en:scene\.label$/, "Range: see the glossary. It is a distance, not a set of values."],
  [/^challenges:challenge\.(range|value)$/, "Here the values a parameter may have, not the range of a ball."],
  [/^(en|pendulum):graph\.(yx|xt|yt|vt|theta|energy)$/, "“A against B”: A is on the vertical axis and B on the horizontal one. Use the wording of school textbooks."],
  [/:fit\.graph/, "“A against B”: A is on the vertical axis and B on the horizontal one. Use the wording of school textbooks."],
  [/^pendulum:solver\.(?!analytical)/, "The name of a numerical method. RK4 stays as it is; keep the name Euler."],
  [/^pendulum:series\./, "Solid and dashed describe how the line is drawn."],
  [/^pendulum:results\.periodsUndamped$/, "The sentence of the row above, after “Without damping:”."],
  [/^pendulum:results\.tiny$/, `${WHOLE}It must fit after “at the end of the run”.`],
  [/:reveal\.(above|below)$/, `${WHOLE}Translate the sentence in “reveal.set” first. If Urdu cannot put one word there, say so under Your comments and we will change the program.`],
  [/:reveal\.set$/, "{side} is “above” or “below”. If that does not work in Urdu, say so under Your comments."],
  [/^challenges:challenge\.separator$/, "A semicolon and a space in English. In Urdu probably “؛ ”. Keep the space."],
  [/^challenges:challenge\.(notYet|success)$/, "Encouraging. “Not yet” means: try again."],
  [/^measure:instrument\.hidden|:why\.hidden/, "Hidden on purpose: it is what the student has to find."],
  [/:settings\.mystery$/, "The value of gravity is kept secret until the student reveals it. Playful, not alarming."],
  [/:settings\.(seed|newSet)$/, "Reading set: all the readings made with one series of random errors."],
  [/:settings\.noise$/, "Adds a small random error to each timing, as with a real stopwatch."],
  [/:csv\.column/, "No Latin comma (,) in a column heading: it would split the column. Use “،” or brackets."],
  [/:csv\.column\.(timeSquared|periodSquared)$/, "Keep t^2 and s^2 as they are: this is how they are typed in a file."],
  [/^site:nav\.(?!label)/, "Keep it short: eight links share the top of a phone's screen."],
  [/^site:site\.title$/, "Change the order only if the browser tab would read better. Usually no change."],
  [/^home:home\.step\d$/, "One word: an instruction to the student."],
  [/^home:home\.step3Body$/, "“Noise” means the small random error of an instrument, not sound."],
  [/^home:home\.tagline$/, "A slogan. Translate the idea, not the words."],
  [/^about:about\.audience\.body$/, "The last sentence will be wrong on an Urdu site. Leave it out; we will change the English too."],
  [/^about:about\.attribution\.credit$/, "Keep “PhysicsLab by Afzaal Ahmad, CC BY 4.0” in Latin letters."],
  [/^about:about\.attribution|^about:footer\.licence/, "Keep the licence names (MIT, CC BY 4.0) in Latin letters."],
  [/^about:about\.privacy/, "This is a promise to the reader: keep its exact meaning, in plain words."],
  [/^theory:theory\.syllabusTag$/, "Not in use yet: no official codes have been checked."],
  [/:prediction\.commit$/, "After this the student cannot change the answer."],
];

export const NOW = "Translate now";
export const AFTER_REVIEW = "Wait: physics review";
export const OWNER = "Wait: owner's details";
export const KEEP = "Leave empty: symbols only";

/** Text whose physics a reviewer may still change. Labels and headings are not in it. */
const PHYSICS: readonly RegExp[] = [
  /^(prediction|pendulum-prediction):(?!prediction\.)/,
  /^challenges:(target|cliff|height)\.(?!title)/,
  /^(measure|pendulum-measure):(task\.(repeat|spread|fit|compare|amplitude)|why\.(shown|hidden)|instrument\.(g|speed|intro)$)/,
  /^(measure|pendulum-measure):(reveal\.(set|above|below|modelWrong|why)|fit\.problem)/,
  /^pendulum:(results\.(periods|energy|spun)|graph\.energyNo)/,
  /^theory:theory\.table\.(caption|force|period)/,
  /^home:home\.\w+Blurb$/,
  /^about:about\.(labs\.(projectile|pendulum|measure)|review\.body)$/,
];

/** Words that are symbols or units, the same in Urdu: a message made only of these is not translated. */
const SYMBOLS = /^(?:[xytuvghLTNRVsmθ]|vx|vy|kg|m\/s|s²|t²|T²|R²|m\/s²|sin|\d+)$/;

export function isSymbolsOnly(text: string): boolean {
  const words = text.replace(/\{\w+\}/g, " ").split(/[^\p{L}\p{N}²/]+/u).filter((word) => /[\p{L}\p{N}]/u.test(word));
  return words.every((word) => SYMBOLS.test(word));
}

function firstMatch<T>(rules: readonly Rule<T>[], text: string): T | undefined {
  return rules.find(([pattern]) => pattern.test(text))?.[1];
}

export interface SheetRow {
  id: string;
  part: string;
  where: string;
  english: string;
  example: string;
  placeholders: string;
  notes: string;
  status: string;
}

export function sheetRows(): SheetRow[] {
  const rows: SheetRow[] = [];
  for (const { catalog, part, only, skip, where } of PARTS) {
    for (const [key, english] of catalogEntries(`apps/site/src/lib/i18n/${catalog}.ts`)) {
      if ((only && !only.test(key)) || skip?.test(key)) continue;
      const id = `${catalog}:${key}`;
      const place = firstMatch(where, key);
      if (place === undefined) throw new Error(`${id}: say where it appears (PARTS in translation-sheet-build.ts)`);
      const names = [...new Set([...english.matchAll(/\{(\w+)\}/g)].map((match) => match[1] ?? ""))];
      const meanings = new Map(
        names.map((name) => {
          const entry = PLACEHOLDERS[`${id}:${name}`] ?? PLACEHOLDERS[name];
          if (!entry) throw new Error(`${id}: explain {${name}} (PLACEHOLDERS in translation-sheet-build.ts)`);
          return [name, entry] as const;
        }),
      );
      rows.push({
        id,
        part,
        where: place,
        english,
        example: names.length === 0 ? "" : english.replace(/\{(\w+)\}/g, (_match, name: string) => meanings.get(name)?.[1] ?? ""),
        placeholders: [...meanings].map(([name, [meaning]]) => `{${name}}: ${meaning}`).join("\n"),
        notes: NOTES.filter(([pattern]) => pattern.test(id)).map(([, note]) => note).join(" "),
        status: english.includes("TODO-owner")
          ? OWNER
          : isSymbolsOnly(english) && key !== "challenge.separator"
            ? KEEP
            : PHYSICS.some((pattern) => pattern.test(id))
              ? AFTER_REVIEW
              : NOW,
      });
    }
  }
  // The same English in two places: say so, so that it gets the same Urdu unless the place asks for another word.
  const first = new Map<string, string>();
  for (const row of rows) {
    const earlier = first.get(row.english);
    if (earlier === undefined) first.set(row.english, row.id);
    else if (row.status !== KEEP) row.notes = `${row.notes} Same English as ${earlier}.`.trim();
  }
  return rows;
}

/** Words that must be the same everywhere. The meaning is how this site uses the word. */
export const GLOSSARY: readonly (readonly [term: string, meaning: string])[] = [
  ["projectile", "An object that is launched and then moves under gravity alone."],
  ["range", "How far from the launch point the ball lands, measured along the ground."],
  ["flight time", "The time from launch to landing."],
  ["launch height", "How high above the ground the ball starts."],
  ["launch speed", "How fast the ball moves at the moment of launch."],
  ["speed", "How fast something moves, without its direction."],
  ["velocity", "Speed together with direction."],
  ["gravity (g)", "On this site: the acceleration due to gravity, in m/s²."],
  ["air resistance", "The force of the air against a moving object. The projectile lab leaves it out."],
  ["pendulum", "A bob that swings on a light rod."],
  ["bob", "The mass at the end of the pendulum."],
  ["length", "On this site: the length of the pendulum, L."],
  ["amplitude", "The angle from which the pendulum is released, measured from the vertical."],
  ["period", "The time of one complete swing, there and back."],
  ["oscillation", "One complete swing, there and back."],
  ["damping", "Loss of energy that makes the swings smaller with time."],
  ["small-angle formula", "T = 2π√(L/g), which is accurate for small swings only."],
  ["solver", "The numerical method the program uses to work out the motion."],
  ["time step", "The short interval in which the program moves the motion forward."],
  ["reading", "One measurement taken with an instrument."],
  ["trial", "One run of the experiment, and its row in the table."],
  ["instrument", "What a reading is taken with: a stopwatch, a ruler or a tape."],
  ["timing error", "The small random error of a stopwatch worked by hand."],
  ["uncertainty", "How far the result may be from the true value because of random errors. Written after ±."],
  ["mean", "The sum of the readings divided by how many there are."],
  ["standard deviation", "How widely repeated readings are spread around their mean."],
  ["standard error", "The standard deviation divided by the square root of the number of readings."],
  ["half-range", "Half the difference between the largest and the smallest reading."],
  ["fit a line", "To find the straight line that lies closest to the points."],
  ["slope", "How steep the fitted line is."],
  ["intercept", "Where the fitted line meets the vertical axis."],
  ["residual, difference", "The height of a point above the fitted line; negative if it is below."],
  ["reveal", "To show a true value that was hidden."],
  ["prediction", "The student's answer before the experiment is run."],
  ["lab", "On this site: one virtual experiment and its page. Also the whole site, as in PhysicsLab."],
  ["theory page", "The page that explains the physics of a lab."],
];

/** A spreadsheet file: quoted cells, and a mark at the start that tells Excel the text is UTF-8. */
function csv(table: readonly (readonly string[])[]): string {
  const quoted = table.map((row) => row.map((value) => `"${value.replace(/"/g, '""')}"`).join(","));
  return `\uFEFF${quoted.join("\n")}\n`;
}

export const SHEET_HEADER = [
  "ID (do not change)",
  "Part of the site",
  "Where it appears",
  "English",
  "Urdu",
  "Status",
  "Example with values",
  "Placeholders",
  "Notes",
  "Your comments",
] as const;

export const buildSheet = (): string =>
  csv([
    SHEET_HEADER,
    ...sheetRows().map((r) => [r.id, r.part, r.where, r.english, "", r.status, r.example, r.placeholders, r.notes, ""]),
  ]);

export const buildGlossary = (): string =>
  csv([["English", "Meaning on this site", "Urdu", "Your comments"], ...GLOSSARY.map(([term, meaning]) => [term, meaning, "", ""])]);
