"use client";

import { useEffect, useRef, useState } from "react";

export function Loader({ onFinish }: { onFinish: () => void }) {
  const [startT] = useState(() => performance.now());
  const finished = useRef(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const MIN_VISIBLE_MS = prefersReduced ? 200 : 1200;
    const MAX_VISIBLE_MS = 2600;
    const EXIT_MS = prefersReduced ? 0 : 850;

    function finishLoader() {
      if (finished.current) return;
      finished.current = true;
      const elapsed = performance.now() - startT;
      const wait = Math.max(0, MIN_VISIBLE_MS - elapsed);
      setTimeout(() => {
        const loader = document.getElementById("loader");
        if (loader) {
          loader.classList.add("exit");
          setTimeout(() => {
            onFinish();
          }, EXIT_MS + 50);
        } else {
          onFinish();
        }
      }, wait);
    }

    setTimeout(() => {
      if (!finished.current) finishLoader();
    }, MAX_VISIBLE_MS);

    if (document.readyState === "complete") {
      finishLoader();
    } else {
      window.addEventListener("load", finishLoader);
    }
    return () => window.removeEventListener("load", finishLoader);
  }, [onFinish]);

  return (
    <div className="loader" id="loader" role="status" aria-label="Loading">
      <div className="loader-brand in" id="loaderBrand">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M4 8c4 2 12 2 16 0" />
          <path d="M4 16c4-2 12-2 16 0" />
        </svg>
        <span>Giestar</span>
      </div>
      <div className="loader-track">
        <div className="loader-fill go" id="loaderFill"></div>
      </div>
    </div>
  );
}
