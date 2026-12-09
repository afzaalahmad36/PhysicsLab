# Security policy

PhysicsLab is a static website: there is no server code, no database, no accounts and no stored user data
(see the privacy note on the About page). The security issues that can still exist are in the site's
JavaScript, in its build and dependencies, or in how it is hosted (headers, the service worker).

## Supported versions

The project is a draft and has no releases. Only the current `main` branch, and the site built from it,
receive fixes.

## Reporting a vulnerability

Please do not open a public issue for a security problem. Report it privately:

- **Contact: TODO-owner (security contact address, or the repository's private vulnerability reporting
  page once the owner has turned it on).**

Include what you found, where (page, file or dependency), how to reproduce it, and what you think the
effect is. You should get an acknowledgement; this is a volunteer project, so please be patient.
Please give a reasonable time to fix a problem before you describe it in public.

Mistakes in the physics are not security issues: report them in a normal issue (the "Physics error" form).

## Scope

In scope: cross-site scripting or injection through a link's parameters, anything that makes the site send
data to another site, a service worker that serves the wrong files, and vulnerable dependencies that the
shipped site actually uses.

Out of scope: findings that need a modified browser or device, attacks on the host or the domain registrar
that are not caused by this repository, and automated scanner reports with no demonstrated effect.
