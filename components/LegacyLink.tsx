"use client";

import { useEffect } from "react";

/** Old share links pointed at the home page (/#b=...). Send them on to the board. */
export function LegacyLink() {
  useEffect(() => {
    if (/^#b=/.test(window.location.hash)) window.location.replace(`/board${window.location.hash}`);
  }, []);
  return null;
}
