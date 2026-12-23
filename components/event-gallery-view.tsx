"use client";

import { createPortal } from "react-dom";
import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import type { EventItem } from "./event-gallery";
import "./event-gallery.css";

type Props = {
  events: readonly EventItem[];
};

const BASE_SECTION_HEIGHT_VH = 100;
const SCROLL_HEIGHT_PER_EVENT_VH = 70;
const LEVEL_TRACK_THRESHOLD = 0.04;

const emptySubscribe = () => () => {};

function useIsClient() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function formatCounter(index: number) {
  return String(index).padStart(2, "0");
}

function getEventKey(event: EventItem, fallbackIndex: number) {
  return event.slug ?? event.id ?? fallbackIndex;
}

function getEventHref(event: EventItem) {
  if (event.href) return event.href;
  if (event.slug) return `/events/${event.slug}`;
  if (event.id) return `/events/${event.id}`;
  return "#events";
}

function getEventBackgroundStyle(event: EventItem) {
  return { backgroundImage: `url("${event.image}")` };
}

type ModalProps = {
  events: readonly EventItem[];
  openIndex: number;
  onSelectIndex: (index: number) => void;
  onClose: () => void;
  triggerRef: RefObject<HTMLElement | null>;
};

function EventPreviewModal({
  events,
  openIndex,
  onSelectIndex,
  onClose,
  triggerRef,
}: ModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const currentEvent = events[openIndex];

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const triggerElement = triggerRef.current;
    const focusTimer = window.requestAnimationFrame(() => closeButtonRef.current?.focus());

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(focusTimer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      triggerElement?.focus();
    };
  }, [onClose, triggerRef]);

  if (!currentEvent) return null;

  return createPortal(
    <div className="va-full" role="dialog" aria-modal="true" aria-label={currentEvent.title}>
      <button
        className="va-dismiss-bg"
        type="button"
        aria-label="Close event preview"
        onClick={onClose}
      />

      <div className="va-detail-card">
        <button
          ref={closeButtonRef}
          className="va-close"
          type="button"
          onClick={onClose}
          aria-label="Close preview"
        >
          ×
        </button>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="va-detail-image"
          src={currentEvent.image}
          alt={currentEvent.title}
        />

        <div className="va-title">
          <div>
            <h2>{currentEvent.title}</h2>
            {currentEvent.detail && <p>{currentEvent.detail}</p>}
          </div>
          <a href={getEventHref(currentEvent)}>
            View detail <span aria-hidden="true">↗</span>
          </a>
        </div>

        <div className="va-thumbs" aria-label="Choose another event">
          {events.map((event, index) => {
            const isSelected = index === openIndex;
            return (
              <button
                key={getEventKey(event, index)}
                type="button"
                className={isSelected ? "on" : ""}
                style={getEventBackgroundStyle(event)}
                onClick={() => onSelectIndex(index)}
                aria-label={`View ${event.title}`}
                aria-pressed={isSelected}
              />
            );
          })}
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default function EventGallery({ events }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const isClient = useIsClient();

  useEffect(() => {
    let frameId = 0;

    const updateTrack = () => {
      frameId = 0;
      const section = sectionRef.current;
      const track = trackRef.current;
      if (!section || !track || track.children.length === 0) return;

      const rect = section.getBoundingClientRect();
      const scrollTravel = Math.max(1, rect.height - window.innerHeight);
      const progress = clamp(-rect.top / scrollTravel, 0, 1);

      const cards = Array.from(track.children) as HTMLElement[];
      const firstCard = cards[0];
      const lastCard = cards[cards.length - 1];
      const firstCenter = firstCard.offsetLeft + firstCard.offsetWidth / 2;
      const lastCenter = lastCard.offsetLeft + lastCard.offsetWidth / 2;
      const offset = window.innerWidth / 2 - firstCenter - progress * (lastCenter - firstCenter);

      track.style.transform = `translate3d(${offset}px, 0, 0)`;

      const nextIndex = Math.round(progress * (events.length - 1));
      const leveled = progress > LEVEL_TRACK_THRESHOLD;
      setActiveIndex((current) => (current === nextIndex ? current : nextIndex));
      setHasStarted((current) => (current === leveled ? current : leveled));
    };

    const scheduleUpdate = () => {
      if (!frameId) {
        frameId = window.requestAnimationFrame(updateTrack);
      }
    };

    updateTrack();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.cancelAnimationFrame(frameId);
    };
  }, [events.length]);

  if (events.length === 0) return null;

  const sectionHeightVh = BASE_SECTION_HEIGHT_VH + events.length * SCROLL_HEIGHT_PER_EVENT_VH;

  return (
    <section
      ref={sectionRef}
      className="va"
      aria-label="Shega Events visual archive"
      style={{ height: `${sectionHeightVh}vh` }}
    >
      <div className="va-pin">
        <p className="va-label">SHEGA EVENTS / A VISUAL ARCHIVE</p>

        <div ref={trackRef} className={`va-track${hasStarted ? " level" : ""}`}>
          {events.map((event, index) => (
            <button
              key={getEventKey(event, index)}
              type="button"
              className="va-card"
              style={getEventBackgroundStyle(event)}
              onClick={(clickEvent) => {
                triggerRef.current = clickEvent.currentTarget;
                setOpenIndex(index);
              }}
              aria-label={`Open ${event.title}`}
            >
              <span>{event.title}</span>
            </button>
          ))}
        </div>

        <p className="va-count" aria-live="polite">
          {formatCounter(activeIndex + 1)} <i>/</i> {formatCounter(events.length)}
        </p>
      </div>

      {isClient && openIndex !== null && (
        <EventPreviewModal
          events={events}
          openIndex={openIndex}
          onSelectIndex={setOpenIndex}
          onClose={() => setOpenIndex(null)}
          triggerRef={triggerRef}
        />
      )}
    </section>
  );
}
