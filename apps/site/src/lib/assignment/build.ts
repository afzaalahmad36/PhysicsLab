// Building an assignment link (Phase 4B, Stage C): pure functions, no storage and no server. The link
// is the lab's own link (every parameter written, clamped) plus the assignment keys, so a lab opens it
// with the same code that opens any shared link.
import { CONTROLS as PENDULUM_CONTROLS } from "../../experiments/pendulum/mode-controls";
import {
  DEFAULT_PARAMS as PENDULUM_DEFAULTS,
  PARAM_NAMES as PENDULUM_NAMES,
  parseParams as parsePendulum,
  type Mode as PendulumMode,
} from "../../experiments/pendulum/definition";
import { serializeUrlState as writePendulum } from "../../experiments/pendulum/url-state";
import { CONTROLS as PROJECTILE_CONTROLS } from "../../experiments/projectile/mode-controls";
import {
  DEFAULT_PARAMS as PROJECTILE_DEFAULTS,
  PARAM_NAMES as PROJECTILE_NAMES,
  parseParams as parseProjectile,
  type Mode as ProjectileMode,
} from "../../experiments/projectile/definition";
import { serializeUrlState as writeProjectile } from "../../experiments/projectile/url-state";
import { QUESTION_KEY } from "../lab/assignment";

export type LabId = "projectile" | "pendulum";
export const LAB_IDS: readonly LabId[] = ["projectile", "pendulum"];

/** Modes a teacher can set: Measure is the student's own task and has no setup to give. */
export const MODES: Record<LabId, readonly string[]> = {
  projectile: ["guided", "free"],
  pendulum: ["guided", "free", "advanced"],
};

export const PATHS: Record<LabId, { lab: string; embed: string }> = {
  projectile: { lab: "/lab/projectile/", embed: "/embed/projectile/" },
  pendulum: { lab: "/lab/pendulum/", embed: "/embed/pendulum/" },
};

/** The parameters a mode lets the student change (the only ones a teacher can set or lock). */
export function controlsFor(lab: LabId, mode: string): readonly string[] {
  return lab === "projectile"
    ? (PROJECTILE_CONTROLS[mode as ProjectileMode] ?? [])
    : (PENDULUM_CONTROLS[mode as PendulumMode] ?? []);
}

export const defaultValues = (lab: LabId): Record<string, string> =>
  Object.fromEntries(
    Object.entries(lab === "projectile" ? PROJECTILE_DEFAULTS : PENDULUM_DEFAULTS).map(
      ([name, value]) => [name, String(value)],
    ),
  );

export interface Setup {
  lab: LabId;
  mode: string;
  /** What the teacher typed, by parameter name. Clamped when the link is built. */
  values: Record<string, string>;
  /** Parameters to fix; names that the mode does not let a student change are dropped. */
  lock: readonly string[];
  /** A 1-based question number, or empty for none. Guided mode only. */
  question: string;
  /** A challenge id, or empty for none. Projectile only. */
  challenge: string;
  projector: boolean;
}

/** The query string ("?...") of the assignment. Parameter values are clamped, as in any link. */
export function buildQuery(setup: Setup): string {
  const { lab, mode, values } = setup;
  const controls = controlsFor(lab, mode);
  const lock = controls.filter((name) => setup.lock.includes(name));
  const view = setup.projector ? ("projector" as const) : ("standard" as const);
  const base =
    lab === "projectile"
      ? writeProjectile({
          params: parseProjectile(values),
          mode: mode as ProjectileMode,
          challenge: setup.challenge || undefined,
          view,
          lock: lock.filter((name): name is (typeof PROJECTILE_NAMES)[number] =>
            (PROJECTILE_NAMES as readonly string[]).includes(name),
          ),
        })
      : writePendulum({
          params: parsePendulum(values),
          mode: mode as PendulumMode,
          solver: "rk4",
          debug: false,
          view,
          lock: lock.filter((name): name is (typeof PENDULUM_NAMES)[number] =>
            (PENDULUM_NAMES as readonly string[]).includes(name),
          ),
        });
  const query = new URLSearchParams(base);
  const question = Number(setup.question);
  if (mode === "guided" && !setup.challenge && Number.isInteger(question) && question >= 1) {
    query.set(QUESTION_KEY, String(question));
  }
  return `?${query.toString()}`;
}

/** The link a student opens. `origin` is empty until the page knows its own address. */
export const studentLink = (setup: Setup, origin: string): string =>
  `${origin}${PATHS[setup.lab].lab}${buildQuery(setup)}`;

export const embedUrl = (setup: Setup, origin: string): string =>
  `${origin}${PATHS[setup.lab].embed}${buildQuery(setup)}`;

const escapeAttribute = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** HTML to paste into a page. `title` names the frame for screen readers. */
export function embedCode(setup: Setup, origin: string, title: string): string {
  return `<iframe src="${escapeAttribute(embedUrl(setup, origin))}" title="${escapeAttribute(title)}" width="100%" height="720" style="border:0" loading="lazy"></iframe>`;
}
