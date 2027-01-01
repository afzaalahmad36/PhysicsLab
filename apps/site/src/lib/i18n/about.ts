// Text of the footer and the About page (server-rendered, never bundled into a lab).
// "TODO-owner" marks what only the owner can supply; `pnpm build` fails on it once SITE_URL is real
// (scripts/check-placeholders.ts, docs/LAUNCH.md).
import { createT } from "./create";

export const aboutT = createT("about", {
  "footer.label": "Site information",
  "footer.licence":
    "Code: MIT licence. Original content: CC BY 4.0. Third-party material keeps its own licence.",
  "footer.status": "Draft: the physics content has not yet had an outside review.",
  "footer.about": "About",
  "footer.repository": "Repository",
  "footer.contact": "Contact: TODO-owner (contact address)",

  "about.title": "About PhysicsLab",
  "about.intro":
    "PhysicsLab is a free, open-source virtual physics lab. It is a draft: please read what has and has not been checked below.",

  "about.mission.h": "Mission",
  "about.mission.body":
    "Many students meet physics practicals only on paper, or share one set of apparatus between a whole class. PhysicsLab lets a student do the experiment themselves: predict, run, measure and explain, on a phone, offline, at no cost.",

  "about.audience.h": "Who it is for",
  "about.audience.body":
    "Secondary and intermediate students, mainly in Pakistan and South Asia, and their teachers. It is designed for low-end Android phones and for places where the connection is slow or absent. An Urdu version is planned; this site is English only for now.",

  "about.labs.h": "What the labs do",
  "about.labs.projectile":
    "Projectile motion: launch from any height and find the range, the highest point and the time of flight.",
  "about.labs.pendulum":
    "Simple pendulum: time the swings and test how the period depends on length and amplitude.",
  "about.labs.more":
    "Also: a mass on a spring, waves on a string, a ripple tank and simple circuits.",
  "about.labs.measure":
    "Every lab has a Measure mode: read values off the screen with realistic error, the way a real practical works, then check them against the theory. Each lab has a theory page that explains the physics.",
  "about.labs.teachers":
    "Teachers can show a lab on a projector, build a link that sets up a task for a class, or put a lab on their own page.",

  "about.review.h": "Review status",
  "about.review.body":
    "No content on this site has had a physics review yet. The calculations are checked by automated tests against known formulas, but the explanations, questions and worked examples have not been read by an outside physics teacher or physicist. Treat everything as a draft until a page says otherwise. Syllabus tags are placeholders and do not name official chapter or outcome codes.",
  "about.review.report":
    "If you find a mistake in the physics, please report it. See how below.",

  "about.contribute.h": "How to contribute",
  "about.contribute.body":
    "The project is open. You can report a physics error or a bug, suggest an improvement, review a theory page, or help with a translation. Start with the guide for contributors, or open an issue.",
  "about.contribute.guide": "Guide for contributors",
  "about.contribute.issues": "Open an issue",
  "about.contribute.contact": "Contact: TODO-owner (contact address)",

  "about.attribution.h": "Licences and attribution",
  "about.attribution.code": "The source code is licensed under the MIT licence.",
  "about.attribution.content":
    "Original content (theory text, explanations, diagrams and documentation) is licensed under Creative Commons Attribution 4.0 (CC BY 4.0). You may copy and adapt it, including in class, if you credit it.",
  "about.attribution.credit": "Please credit it as: PhysicsLab by Afzaal Ahmad, CC BY 4.0.",
  "about.attribution.third":
    "Third-party material keeps its own licence, with its source recorded next to it. We do not copy text or pictures from other simulations or textbooks.",

  "about.privacy.h": "Privacy",
  "about.privacy.intro": "This is what the site does with your data, in plain words.",
  "about.privacy.cookies": "No cookies. The site does not set or read cookies.",
  "about.privacy.accounts": "No accounts. There is nothing to sign in to, and the site has no server code of its own.",
  "about.privacy.analytics":
    "No analytics or tracking. The site loads no outside scripts, fonts or images: every file comes from the site itself.",
  "about.privacy.storage":
    "Nothing you do is stored. Your predictions, measurements and results stay in the page and are gone when you close or reload it. The site does not use local storage or any other store for them.",
  "about.privacy.links":
    "Links and downloads stay on your device. The settings of an experiment are written into the address in your browser, and a CSV download is made in your browser from numbers already on your screen. Nothing is uploaded. If you share a link, you are the one who sends it.",
  "about.privacy.worker":
    "Offline use. After your first visit, a service worker saves the site's own files (pages, scripts, styles and fonts that ship with the site) on your device so that the labs work without a connection. It saves no data about you. To remove it, clear this site's data in your browser.",
  "about.privacy.host":
    "Like any web page, opening one sends a normal request to the server that hosts the site, which sees the address you asked for and your network address. The site adds nothing to that request.",
  "about.privacy.links.out":
    "Links to other sites, such as the repository, take you to places with their own policies.",
});
