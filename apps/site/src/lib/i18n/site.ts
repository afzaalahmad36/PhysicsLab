// Text for page metadata and the site header (server-rendered, not bundled into the labs).
import { createT } from "./create";

export const siteT = createT({
  "site.description":
    "A free, open-source virtual physics lab for secondary school students: projectile motion, the simple pendulum and a mass on a spring.",
  "site.title": "{page} | {app}",
  "site.language": "Language",
  "nav.label": "Main",
  "nav.projectile": "Projectile lab",
  "nav.pendulum": "Pendulum lab",
  "nav.springMass": "Spring lab",
  "nav.waves": "Waves lab",
  "nav.ripple": "Ripple tank",
  "nav.circuit": "Circuits",
  "nav.teacher": "For teachers",
  "nav.about": "About",
  "embed.open": "Open in PhysicsLab",
  "notfound.title": "Page not found",
  "notfound.body": "There is no page at this address. It may have moved, or the address may have a typo.",
  "notfound.home": "Go to the home page",
  "offline.title": "You are offline",
  "offline.body":
    "This page is not saved on this device. Pages you have already opened here still work: choose one.",
});
