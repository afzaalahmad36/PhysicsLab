"use client";

import { useEffect, useState } from "react";
import type { Question } from "./question";

export type PredictionModule = typeof import("./prediction");

/** The open question, and the prediction chunk once a question has needed it. */
export function usePrediction() {
  const [question, setQuestion] = useState<Question | null>(null);
  const [module, setModule] = useState<PredictionModule | null>(null);
  const wanted = question !== null;

  useEffect(() => {
    if (!wanted || module) return;
    let cancelled = false;
    void import("./prediction").then((loaded) => {
      if (!cancelled) setModule(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, [wanted, module]);

  return { question, setQuestion, module };
}
