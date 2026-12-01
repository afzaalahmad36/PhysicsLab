"use client";

// The small part of challenges that is always loaded: which one is open, and loading the rest.
import { useEffect, useState } from "react";
import type { Params } from "../definition";

export type ChallengeModule = typeof import("./index");

export interface ChallengeState {
  /** null shows the list of challenges. */
  id: string | null;
  /** The setup that was last launched. */
  launched: Params | null;
  /** The launched setup whose flight has been watched to the end. */
  watched: Params | null;
  /** The setup from before, restored on close. */
  returnTo: Params;
}

export function useChallenges() {
  const [challenge, setChallenge] = useState<ChallengeState | null>(null);
  const [module, setModule] = useState<ChallengeModule | null>(null);
  const wanted = challenge !== null;

  useEffect(() => {
    if (!wanted) return;
    let current = true;
    void import("./index").then((loaded) => {
      if (current) setModule(loaded);
    });
    return () => {
      current = false;
    };
  }, [wanted]);

  return { challenge, setChallenge, module };
}
