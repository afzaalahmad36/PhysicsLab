"use client";
// "Open in PhysicsLab": the full lab in a new tab, with the setup the student has now (the lab keeps
// the address of the frame up to date). Embed pages only.
import type { ReactNode } from "react";

export function OpenFull({ path, children }: { path: string; children: ReactNode }) {
  return (
    <a
      href={path}
      target="_blank"
      rel="noopener"
      // Read when it is used, so it is always the current setup.
      onClick={(event) => {
        event.currentTarget.href = path + window.location.search;
      }}
    >
      {children}
    </a>
  );
}
