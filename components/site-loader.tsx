"use client";

import { useEffect, useState } from "react";

export function SiteLoader() {
  const [visible, setVisible] = useState(true);
  const [exiting, setExiting] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("shega-lock");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      const timer = window.setTimeout(() => { root.classList.remove("shega-lock"); setVisible(false); }, 450);
      return () => { window.clearTimeout(timer); root.classList.remove("shega-lock"); };
    }
    const first = window.setTimeout(() => setStatus("Hold tight"), 180);
    const second = window.setTimeout(() => setStatus("Selam!"), 1450);
    const third = window.setTimeout(() => setStatus(""), 2650);
    const finish = window.setTimeout(() => setExiting(true), 3050);
    const remove = window.setTimeout(() => { root.classList.remove("shega-lock"); setVisible(false); }, 3900);
    return () => {
      [first, second, third, finish, remove].forEach(window.clearTimeout);
      root.classList.remove("shega-lock");
    };
  }, []);

  if (!visible) return null;
  return <div className={`shega-loader${exiting ? " is-exiting" : ""}`} role="status" aria-label="Loading Shega Events">
    <div className="shega-loader-logo" aria-hidden="true"><span>SHEGA EVENTS<sup>®</sup></span>
      <svg viewBox="-12 -12 24 24" className="shega-loader-mark" aria-hidden="true">{Array.from({ length: 8 }, (_, i) => <ellipse key={i} cy="-7" rx="2.3" ry="5" transform={`rotate(${i * 45})`} style={{ animationDelay: `${1.45 + i * .08}s` }} />)}</svg>
    </div>
    <div className="shega-loader-status" aria-hidden="true">{status}</div><div className="shega-loader-bar" />
  </div>;
}
