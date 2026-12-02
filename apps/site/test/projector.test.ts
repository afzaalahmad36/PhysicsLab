import { describe, expect, it } from "vitest";
import { parseUrlState as parsePendulum, serializeUrlState as writePendulum, DEFAULT_STATE as pendulumDefault } from "../src/experiments/pendulum/url-state";
import { parseUrlState as parseProjectile, serializeUrlState as writeProjectile, DEFAULT_STATE as projectileDefault } from "../src/experiments/projectile/url-state";
import { parseView, writeView } from "../src/lib/lab/view";

describe("the view key", () => {
  it("is the projector only for exactly view=projector", () => {
    expect(parseView(new URLSearchParams("view=projector"))).toBe("projector");
    for (const search of ["", "view=standard", "view=", "view=Projector", "view=projector2", "mode=free"]) {
      expect(parseView(new URLSearchParams(search)), search).toBe("standard");
    }
  });

  it("is written only for the projector", () => {
    const standard = new URLSearchParams();
    writeView(standard, "standard");
    expect(standard.toString()).toBe("");
    const projector = new URLSearchParams();
    writeView(projector, "projector");
    expect(projector.toString()).toBe("view=projector");
  });
});

describe("lab links with the view", () => {
  it("a link without the key is unchanged: it parses and writes as before", () => {
    expect(parsePendulum("?mode=free")).not.toHaveProperty("view");
    expect(parseProjectile("?mode=free")).not.toHaveProperty("view");
    expect(writePendulum(pendulumDefault)).not.toContain("view");
    expect(writeProjectile(projectileDefault)).not.toContain("view");
  });

  it("round-trips the projector view in both labs, with the rest of the state", () => {
    const pendulum = parsePendulum(`${writePendulum({ ...pendulumDefault, view: "projector" })}`);
    expect(pendulum.view).toBe("projector");
    expect(pendulum.params).toEqual(pendulumDefault.params);
    const projectile = parseProjectile(`${writeProjectile({ ...projectileDefault, view: "projector" })}`);
    expect(projectile.view).toBe("projector");
    expect(projectile.params).toEqual(projectileDefault.params);
  });

  it("ignores a junk value and unknown keys", () => {
    expect(parsePendulum("?view=%00&x=1&mode=free")).not.toHaveProperty("view");
    expect(parseProjectile("?view=big")).not.toHaveProperty("view");
  });
});
