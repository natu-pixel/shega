import { getAdminEnv, isSameOrigin } from "@/lib/admin";

const experiences = new Set([
  "Live Concert or Festival",
  "Brand Activation or Sponsorship",
  "Sports, Fight Night or Showcase",
  "Private or Custom Production",
]);

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Invalid request origin." }, { status: 403 });
  try {
    const body = await request.json() as Record<string, unknown>;
    // Silently accept bot submissions to avoid exposing the honeypot.
    if (typeof body.website === "string" && body.website.trim()) return Response.json({ reference: "received" });
    const text = (key: string, max: number) => typeof body[key] === "string" ? (body[key] as string).trim().slice(0, max) : "";
    const experienceType = text("experienceType", 80);
    const name = text("name", 120);
    const email = text("email", 254);
    if (!experiences.has(experienceType) || !name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json({ error: "Please provide your experience type, name and a valid email." }, { status: 400 });
    }
    const env = await getAdminEnv();
    if (!env.CONTENT_DB) return Response.json({ error: "Inquiry submissions are temporarily unavailable. Please email hello@shegaevents.com." }, { status: 503 });
    const random = new Uint8Array(2);
    crypto.getRandomValues(random);
    const reference = `SHG-${new Date().getFullYear()}-${Array.from(random, (byte) => byte.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
    const data = {
      experienceType, dateWindow: text("dateWindow", 40), city: text("city", 120), attendance: text("attendance", 40),
      currency: body.currency === "ETB" ? "ETB" : "USD", budget: text("budget", 60), projectTitle: text("projectTitle", 120),
      priorities: Array.isArray(body.priorities) ? body.priorities.filter((item): item is string => typeof item === "string").slice(0, 10) : [],
      notes: text("notes", 4000), name, email, phone: text("phone", 60), organization: text("organization", 160),
    };
    await env.CONTENT_DB.prepare("INSERT INTO site_inquiries (reference, experience_type, name, email, data) VALUES (?, ?, ?, ?, ?)")
      .bind(reference, experienceType, name, email, JSON.stringify(data)).run();
    return Response.json({ reference });
  } catch {
    return Response.json({ error: "Could not save your inquiry. Please try again or email hello@shegaevents.com." }, { status: 503 });
  }
}
