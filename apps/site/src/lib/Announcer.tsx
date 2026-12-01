"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./announcer.module.css";

const SETTLE_MS = 1000;

/**
 * Tells screen readers about a changed message once it has stopped changing, so dragging a slider
 * does not flood them. The message present on load is not announced.
 */
export function Announcer({ message }: { message: string }) {
  const first = useRef(message);
  const [settled, setSettled] = useState("");

  useEffect(() => {
    if (message === first.current) return;
    const timer = window.setTimeout(() => {
      // From now on every change is announced, including a return to the first message.
      first.current = "";
      setSettled(message);
    }, SETTLE_MS);
    return () => window.clearTimeout(timer);
  }, [message]);

  return (
    <p aria-live="polite" data-testid="announcer" className={styles.visuallyHidden}>
      {settled}
    </p>
  );
}
