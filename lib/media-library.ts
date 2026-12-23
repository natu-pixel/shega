export type LibraryPhoto = {
  url: string;
  label: string;
  source: "library" | "uploaded";
};

/**
 * Canonical built-in event photos stored in `public/events/`.
 * Keeping a single list here ensures the admin Photo Library always shows
 * every available photo in one place.
 */
export const STATIC_EVENT_PHOTOS: readonly LibraryPhoto[] = [
  { url: "/events/kemen-lejemer/01-live-duet.jpg", label: "Kemen Lejemer — Live Duet", source: "library" },
  { url: "/events/kemen-lejemer/02-user-selected-entrance.jpg", label: "Kemen Lejemer — Entrance", source: "library" },
  { url: "/events/kemen-lejemer/03-solo-performance.jpg", label: "Kemen Lejemer — Solo Performance", source: "library" },
  { url: "/events/kemen-lejemer/04-group-performance.jpg", label: "Kemen Lejemer — Group Performance", source: "library" },
  { url: "/events/keberaf/01-concert.jpg", label: "Ke Beraf — Concert 01", source: "library" },
  { url: "/events/keberaf/02-concert.jpg", label: "Ke Beraf — Concert 02", source: "library" },
  { url: "/events/keberaf/03-concert.jpg", label: "Ke Beraf — Concert 03", source: "library" },
  { url: "/events/keberaf/04-concert.jpg", label: "Ke Beraf — Concert 04", source: "library" },
  { url: "/events/halo-hawassa/01-yohana-stage-crowd.jpg", label: "Halo Hawassa — Stage & Crowd", source: "library" },
  { url: "/events/halo-hawassa/02-hawassa-concert.jpg", label: "Halo Hawassa — Concert 02", source: "library" },
  { url: "/events/halo-hawassa/03-hawassa-stage-wide.jpg", label: "Halo Hawassa — Stage Wide", source: "library" },
  { url: "/events/halo-hawassa/04-hawassa-concert.jpg", label: "Halo Hawassa — Concert 04", source: "library" },
  { url: "/events/rophnan-finale/01-aerial-stage-and-crowd.jpg", label: "Rophnan Finale — Aerial Stage", source: "library" },
  { url: "/events/rophnan-finale/02-dancers-onstage.jpg", label: "Rophnan Finale — Dancers", source: "library" },
  { url: "/events/rophnan-finale/03-rophnan-onstage.jpg", label: "Rophnan Finale — Onstage", source: "library" },
  { url: "/events/rophnan-finale/04-user-selected-crowd.jpg", label: "Rophnan Finale — Crowd", source: "library" },
  { url: "/events/wazema/01-live-performance.jpg", label: "Wazema — Live Performance", source: "library" },
  { url: "/events/wazema/02-stage-smoke.jpg", label: "Wazema — Stage Smoke", source: "library" },
  { url: "/events/wazema/03-concert-atmosphere.jpg", label: "Wazema — Atmosphere", source: "library" },
  { url: "/events/wazema/04-live-show.jpg", label: "Wazema — Live Show", source: "library" },
  { url: "/events/great-arbaminch-run/01-race-photo.jpg", label: "Great Arbaminch Run — 01", source: "library" },
  { url: "/events/great-arbaminch-run/02-race-photo.jpg", label: "Great Arbaminch Run — 02", source: "library" },
  { url: "/events/great-arbaminch-run/03-race-photo.jpg", label: "Great Arbaminch Run — 03", source: "library" },
  { url: "/events/great-arbaminch-run/04-race-photo.jpg", label: "Great Arbaminch Run — 04", source: "library" },
  { url: "/events/yohanna-halo-hawassa.jpg", label: "Yohanna — Halo Hawassa", source: "library" },
  { url: "/events/ETFC_193.webp", label: "ETFC — 193", source: "library" },
  { url: "/events/ETFC_264.webp", label: "ETFC — 264", source: "library" },
  { url: "/events/ETFC_304.webp", label: "ETFC — 304", source: "library" },
];

export function mergePhotoLibrary(
  uploadedUrls: readonly string[],
  eventImages: readonly string[],
): LibraryPhoto[] {
  const seen = new Set<string>();
  const result: LibraryPhoto[] = [];

  for (const url of uploadedUrls) {
    if (!url || seen.has(url)) continue;
    seen.add(url);
    const filename = url.split("/").pop() ?? "Uploaded photo";
    result.push({ url, label: filename, source: "uploaded" });
  }

  for (const item of STATIC_EVENT_PHOTOS) {
    if (seen.has(item.url)) continue;
    seen.add(item.url);
    result.push(item);
  }

  for (const url of eventImages) {
    if (!url || seen.has(url)) continue;
    seen.add(url);
    const filename = url.split("/").pop() ?? "Event photo";
    result.push({ url, label: filename, source: "uploaded" });
  }

  return result;
}
