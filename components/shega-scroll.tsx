"use client";

import { useEffect, useRef } from "react";
import "./shega-scroll.css";

const SERVICE_PHOTOS = [
  "/events/services/service-1.jpg",
  "/events/services/service-2.jpg",
  "/events/services/service-3.jpg",
];

export function ShegaScroll() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;

    let observer: IntersectionObserver | undefined;
    if ("IntersectionObserver" in window) {
      root.classList.add("js");
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            entry.target.classList.toggle("in", entry.isIntersecting);
          });
        },
        { threshold: 0.2 },
      );
      root.querySelectorAll(".services-row").forEach((el) => {
        observer?.observe(el);
      });
    }

    const motionQuery = window.matchMedia("(prefers-reduced-motion: no-preference)");
    if (!motionQuery.matches) {
      return () => observer?.disconnect();
    }

    const rows = Array.from(root.querySelectorAll<HTMLElement>(".services-row"));
    let busy = false;

    const move = () => {
      busy = false;
      const h = window.innerHeight;
      const w = Math.min(window.innerWidth, 1200);

      rows.forEach((row, index) => {
        const bounds = row.getBoundingClientRect();
        const p = Math.max(-1, Math.min(1, (bounds.top + bounds.height / 2 - h / 2) / h));
        const media = row.querySelector<HTMLElement>(".services-pic > *");
        const heading = row.querySelector<HTMLElement>("h2");
        const arrow = row.querySelector<HTMLElement>(".services-txt a");

        if (media) media.style.translate = `0 ${-p * 12}%`;
        if (heading) heading.style.translate = `${p * w * 0.12 * (index % 2 ? -1 : 1)}px 0`;
        if (arrow) arrow.style.translate = `${p * 60}px 0`;
      });
    };

    const onScroll = () => {
      if (!busy) {
        busy = true;
        requestAnimationFrame(move);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", move);
    move();

    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", move);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="services"
      className="services-section"
      aria-label="Shega Events services and experiences"
    >
      <header className="services-header">
        <div>
          <p className="services-kicker">OUR SERVICES</p>
          <h2 className="services-title">What we do</h2>
        </div>
        <p className="services-subtitle">
          End-to-end event management, day-of coordination, and experiential brand activations.
        </p>
      </header>

      <article className="services-row">
        <div className="services-pic">
          <img src={SERVICE_PHOTOS[0]} alt="Event management" />
        </div>
        <div className="services-txt">
          <small>(1)</small>
          <h2>
            <span>Event management</span>
          </h2>
          <h3>
            <span>From first idea to final moment.</span>
          </h3>
          <p>We plan, produce and deliver your whole event.</p>
          <a href="#contact" aria-label="Ask about Event management">
            →
          </a>
        </div>
      </article>

      <article className="services-row is-flipped">
        <div className="services-pic">
          <img src={SERVICE_PHOTOS[1]} alt="Event coordination" />
        </div>
        <div className="services-txt">
          <small>(2)</small>
          <h2>
            <span>Event coordination</span>
          </h2>
          <h3>
            <span>Calm on the day.</span>
          </h3>
          <p>You have the plan. We run the day with attention to every detail.</p>
          <a href="#contact" aria-label="Ask about Event coordination">
            →
          </a>
        </div>
      </article>

      <article className="services-row">
        <div className="services-pic">
          <img src={SERVICE_PHOTOS[2]} alt="Experiential marketing" />
        </div>
        <div className="services-txt">
          <small>(3)</small>
          <h2>
            <span>Experiential marketing</span>
          </h2>
          <h3>
            <span>Brands people can feel.</span>
          </h3>
          <p>ATL and BTL experiences that connect your brand with people.</p>
          <a href="#contact" aria-label="Ask about Experiential marketing">
            →
          </a>
        </div>
      </article>
    </section>
  );
}
