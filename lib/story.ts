export type EventInfo = {
  title: string;
  description: string;
  facts: readonly { label: string; value: string }[];
  source: { url: string; label: string };
  attributionNote: string;
};

export type Chapter = {
  id: string;
  name: string;
  eyebrow: string;
  line: string;
  frames: number;
  assetRevision?: string;
  focalX: number;
  focalY: number;
  details: EventInfo;
};

const FRAME_COUNT = 150;
const FRAMES_DIRECTORY = "/frames/hero";
const eventDetails: EventInfo = {
  title: "Made for the moment",
  description: "We bring people together through live experiences, creative production and moments that stay with you long after the lights go down.",
  facts: [
    { label: "What we create", value: "Live experiences" },
    { label: "What matters", value: "Real connection" },
  ],
  source: { url: "https://www.instagram.com/shega_events/", label: "Explore Shega Events" },
  attributionNote: "The scroll experience uses frames from the user-provided ETFC and Shega website videos.",
};

export const CHAPTERS: readonly Chapter[] = [
  { id: "etfc", name: "ETFC", eyebrow: "LIVE IN ADDIS ABABA", line: "A crowd brought together.", frames: FRAME_COUNT, focalX: 0.5, focalY: 0.5, details: eventDetails },
  { id: "shega", name: "Shega Events", eyebrow: "THE EXPERIENCE", line: "A moment that stays.", frames: FRAME_COUNT, focalX: 0.5, focalY: 0.5, details: eventDetails },
];

export function frameUrl(chapter: Chapter, index: number): string {
  const frame = String(Math.min(Math.max(Math.round(index), 0), chapter.frames - 1) + 1).padStart(3, "0");
  const revision = chapter.assetRevision ? `?v=${encodeURIComponent(chapter.assetRevision)}` : "";
  return `${FRAMES_DIRECTORY}/${chapter.id}/${frame}.webp${revision}`;
}

export function posterUrl(chapter: Chapter): string {
  return frameUrl(chapter, 0);
}

export const TOTAL_HERO_FRAMES = CHAPTERS.reduce((total, chapter) => total + chapter.frames, 0);
