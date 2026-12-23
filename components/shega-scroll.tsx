"use client";

import { useEffect, useRef, useState } from "react";
import { hasPlacement, type ManagedEvent } from "@/lib/admin";
import { getLocalPreviewEvents } from "@/lib/admin-preview";

const DEFAULT_PHOTOS = [
  "/events/keberaf/03-concert.jpg",
  "/events/kemen-lejemer/01-live-duet.jpg",
  "/events/rophnan-finale/03-rophnan-onstage.jpg",
];
const steps = [
  ["Event management", "End-to-end planning, production and delivery."],
  ["Event coordination", "Calm, detail-led coordination on the day."],
  ["Experiential marketing", "ATL and BTL experiences that connect brands with people."],
  ["Request a quote", "Tell us what you’re planning and let’s make it happen."],
] as const;
const colors = ["#1a1815", "#e4601f", "#4a2f3c"];
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const range = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const ease = (t: number) => t * t * (3 - 2 * t);

export function ShegaScroll() {
  const ref = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);
  const [photos, setPhotos] = useState<string[]>(DEFAULT_PHOTOS);

  useEffect(() => {
    const preview = getLocalPreviewEvents();
    const request = preview
      ? Promise.resolve(preview.filter((item) => item.published))
      : fetch("/api/events", { cache: "no-store" }).then((response) =>
          response.ok ? (response.json() as Promise<ManagedEvent[]>) : [],
        );

    request
      .then((items) => {
        const assigned = items
          .filter((item) => item.published && hasPlacement(item, "services") && item.image)
          .map((item) => item.image);
        if (assigned.length === 0) return;
        setPhotos([
          assigned[0],
          assigned[1 % assigned.length],
          assigned[2 % assigned.length],
        ]);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const section = ref.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      setProgress(clamp(-rect.top / Math.max(1, rect.height - window.innerHeight)));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, []);

  const intro = ease(range(progress, 0, .14));
  const step = Math.min(3, Math.floor(range(progress, .14, .82) * 4));
  const end = ease(range(progress, .82, .9));
  const zoom = ease(range(progress, .3, .36)) * (1 - end);
  const color = step === 2 ? colors[Math.min(2, Math.floor(range(progress, .48, .65) * 3))] : colors[step === 3 ? 1 : 0];
  const stack = step === 3 ? 1 - end : 0;

  return <section ref={ref} id="services" className="ss" aria-label="Shega Events services and experiences">
    <div className="ss-pin">
      <div className="ss-stage">
        <div className="ss-poster" style={{ background: color, transform: `scale(${1 + zoom * .16})` }}>
          <div className="ss-photo">{photos.map((src, i) => <img key={src} src={src} alt="" style={{ opacity: step % 3 === i ? 1 : 0 }} />)}</div>
          <b>Shega Events</b>
        </div>
        {[0, 1, 2, 3, 4].map((i) => {
          const k = i - 2;
          const away = 1 - intro;
          const show = Math.max(away > .02 ? 1 : 0, stack);
          return <img key={i} className="ss-card" src={photos[i % 3]} alt="" style={{ opacity: show, transform: `translate(-50%,-50%) translate(${k * (stack ? 60 : 34)}px, ${stack ? Math.abs(k) * 22 : -away * 38}vh) rotate(${k * 9}deg) scale(${stack ? .75 : .4 + away * .6})` }} />;
        })}
        <div className="ss-strip" style={{ opacity: stack }}>{[0, 1, 2, 0, 1, 2].map((n, i) => <img key={i} src={photos[n]} alt="" />)}</div>
      </div>
      <div className="ss-side">
        <ol style={{ opacity: intro * (1 - end), visibility: end === 1 ? "hidden" : "visible" }}>
          {steps.map(([name, text], i) => <li key={name} className={i === step ? "on" : ""}>
            <small>0{i + 1}</small><h3>{i === 3 ? <a href="#contact">{name}</a> : name}</h3><p>{text}</p>
            {i === 2 && <div className="ss-dots">{colors.map((c) => <i key={c} style={{ background: c, outlineColor: color === c ? c : "transparent" }} />)}</div>}
          </li>)}
        </ol>
        <div className="ss-end" style={{ visibility: end ? "visible" : "hidden" }}>
          <h2>Ideas into experiences.</h2><a href="#contact">Let’s talk</a>
        </div>
      </div>
    </div>
  </section>;
}
