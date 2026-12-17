"use client";

import { useState, type FormEvent, type ReactNode } from "react";

const experienceTypes = [
  ["Live Concert or Festival", "Stage production, crowd flow, artist & sound direction"],
  ["Brand Activation or Sponsorship", "Experiential pop-ups, sampling, launch moments"],
  ["Sports, Fight Night or Showcase", "Arena staging, broadcast energy, crowd operations"],
  ["Private or Custom Production", "Bespoke concepts, VIP gatherings, special formats"],
] as const;
const priorities = ["Creative concept & vibe", "Full production & staging", "Audience & hype", "Sponsor / brand integration", "Tight timeline execution"];
const attendanceOptions = ["Under 250", "250–1,000", "1,000–5,000", "5,000+"];
const budgets = {
  USD: ["Exploratory / Need estimate", "$10k–$25k", "$25k–$75k", "$75k+"],
  ETB: ["Exploratory / Need estimate", "Under 1M ETB", "1M–5M ETB", "5M+ ETB"],
};

type Inquiry = {
  experienceType: string; dateWindow: string; city: string; attendance: string; currency: "USD" | "ETB"; budget: string;
  projectTitle: string; priorities: string[]; notes: string; name: string; email: string; phone: string; organization: string;
};
const initialInquiry: Inquiry = { experienceType: "", dateWindow: "", city: "", attendance: "", currency: "USD", budget: "", projectTitle: "", priorities: [], notes: "", name: "", email: "", phone: "", organization: "" };

function ChoiceGroup({ label, value, options, onChange }: { label: string; value: string; options: readonly string[]; onChange: (value: string) => void }) {
  return <fieldset className="inquiry-choice-field"><legend>{label}</legend><div className="inquiry-chip-row">{options.map((option) => <button key={option} type="button" className={`inquiry-chip ${value === option ? "is-selected" : ""}`} aria-pressed={value === option} onClick={() => onChange(value === option ? "" : option)}>{option}</button>)}</div></fieldset>;
}

export function InquiryForm() {
  const [step, setStep] = useState(1);
  const [inquiry, setInquiry] = useState<Inquiry>(initialInquiry);
  const [reference, setReference] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function update<K extends keyof Inquiry>(key: K, value: Inquiry[K]) { setInquiry((current) => ({ ...current, [key]: value })); }
  function next() {
    if (step === 1 && !inquiry.experienceType) { setError("Choose the kind of experience you’re planning to continue."); return; }
    setError(""); setStep((current) => Math.min(4, current + 1));
  }
  function back() { setError(""); setStep((current) => Math.max(1, current - 1)); }
  function togglePriority(priority: string) { update("priorities", inquiry.priorities.includes(priority) ? inquiry.priorities.filter((item) => item !== priority) : [...inquiry.priorities, priority]); }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const form = new FormData(event.currentTarget);
      const website = String(form.get("website") || "");
      const response = await fetch("/api/inquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...inquiry, website }) });
      const result = await response.json() as { reference?: string; error?: string };
      if (!response.ok || !result.reference) throw new Error(result.error || "Could not send your inquiry. Please try again.");
      setReference(result.reference);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not send your inquiry. Please try again."); }
    finally { setBusy(false); }
  }

  function restart() { setInquiry(initialInquiry); setReference(""); setStep(1); setError(""); }

  if (reference) return <section className="inquiry-confirmation" aria-live="polite">
    <span className="inquiry-kicker">INQUIRY RECEIVED · {reference}</span>
    <h3>We’ve got your brief.</h3>
    <p>Thanks, {inquiry.name.trim().split(/\s+/)[0]} — your inquiry for <strong>{inquiry.experienceType}</strong> in <strong>{inquiry.city || "your target location"}</strong> is with the Shega Events team.</p>
    <div className="inquiry-next-steps"><h4>What happens next</h4><ol><li>A producer reviews your timeline, scale, and goals.</li><li>We’ll follow up at <strong>{inquiry.email}</strong>{inquiry.phone ? ` or ${inquiry.phone}` : ""} to discuss next steps.</li><li>Keep your reference ID: <strong>{reference}</strong>.</li></ol></div>
    <div className="inquiry-actions"><button type="button" className="inquiry-primary" onClick={restart}>Start another inquiry</button><a href="#events">Explore past events ↗</a></div>
  </section>;

  const field = (label: string, control: ReactNode, wide = false) => <label className={`inquiry-field ${wide ? "inquiry-field-wide" : ""}`}><span>{label}</span>{control}</label>;

  return <form className="inquiry-wizard" onSubmit={submit}>
    <div className="inquiry-progress"><div><span>INQUIRY</span><strong>STEP {step} <i>OF 4</i></strong></div><div className="inquiry-progress-track"><span style={{ width: `${step * 25}%` }} /></div></div>
    <div className="inquiry-step" key={step}>
      {step === 1 && <>
        <span className="inquiry-kicker">FIRST, THE BIG IDEA</span><h4>What kind of experience are you planning?</h4>
        <div className="inquiry-experience-grid">{experienceTypes.map(([title, detail]) => <button key={title} type="button" className={`inquiry-experience-card ${inquiry.experienceType === title ? "is-selected" : ""}`} aria-pressed={inquiry.experienceType === title} onClick={() => { update("experienceType", title); setError(""); }}><span className="inquiry-card-check">{inquiry.experienceType === title ? "✓" : "↗"}</span><strong>{title}</strong><small>{detail}</small></button>)}</div>
      </>}
      {step === 2 && <>
        <span className="inquiry-kicker">ROUGH ESTIMATES ARE FINE</span><h4>Set the timing, location & scale.</h4>
        <div className="inquiry-fields-grid">
          {field("Target date or window", <><input type="date" value={/^\d{4}-\d{2}-\d{2}$/.test(inquiry.dateWindow) ? inquiry.dateWindow : ""} onChange={(e) => update("dateWindow", e.target.value)} /><div className="inquiry-chip-row">{["Next 30 days", "1–3 months", "3–6+ months", "Flexible"].map((v) => <button type="button" key={v} className={`inquiry-chip ${inquiry.dateWindow === v ? "is-selected" : ""}`} aria-pressed={inquiry.dateWindow === v} onClick={() => update("dateWindow", v)}>{v}</button>)}</div></> , true)}
          {field("City / venue status", <input value={inquiry.city} onChange={(e) => update("city", e.target.value)} placeholder="Addis Ababa — venue TBD" maxLength={120} />, true)}
          <div className="inquiry-field inquiry-field-wide"><ChoiceGroup label="Estimated attendance" value={inquiry.attendance} options={attendanceOptions} onChange={(v) => update("attendance", v)} /></div>
          <div className="inquiry-field inquiry-field-wide"><fieldset className="inquiry-choice-field"><legend>Estimated budget range</legend><div className="inquiry-currency-toggle" role="group" aria-label="Budget currency">{(["USD", "ETB"] as const).map((currency) => <button type="button" key={currency} aria-pressed={inquiry.currency === currency} className={inquiry.currency === currency ? "is-selected" : ""} onClick={() => { update("currency", currency); update("budget", ""); }}>{currency}</button>)}</div><div className="inquiry-chip-row">{budgets[inquiry.currency].map((v) => <button type="button" key={v} className={`inquiry-chip ${inquiry.budget === v ? "is-selected" : ""}`} aria-pressed={inquiry.budget === v} onClick={() => update("budget", v)}>{v}</button>)}</div></fieldset></div>
        </div>
      </>}
      {step === 3 && <>
        <span className="inquiry-kicker">THE DETAILS THAT MAKE IT YOURS</span><h4>Share the vision.</h4>
        <div className="inquiry-fields-grid">
          {field("Project title / hook", <input value={inquiry.projectTitle} onChange={(e) => update("projectTitle", e.target.value)} placeholder="Summer Launch Night" maxLength={120} />, true)}
          <div className="inquiry-field inquiry-field-wide"><fieldset className="inquiry-choice-field"><legend>What matters most? <small>Choose any that fit</small></legend><div className="inquiry-chip-row">{priorities.map((v) => <button type="button" key={v} className={`inquiry-chip ${inquiry.priorities.includes(v) ? "is-selected" : ""}`} aria-pressed={inquiry.priorities.includes(v)} onClick={() => togglePriority(v)}>{v}</button>)}</div></fieldset></div>
          {field("Notes or brief link", <textarea value={inquiry.notes} onChange={(e) => update("notes", e.target.value)} rows={5} placeholder="Share mood, goals, or paste a link to a deck or brief…" maxLength={4000} />, true)}
        </div>
      </>}
      {step === 4 && <>
        <span className="inquiry-kicker">ONE LAST THING</span><h4>Where can we reach you?</h4>
        <div className="inquiry-fields-grid">
          {field("Full name", <input autoComplete="name" required value={inquiry.name} onChange={(e) => update("name", e.target.value)} placeholder="Your name" maxLength={120} />)}
          {field("Work email", <input type="email" autoComplete="email" required value={inquiry.email} onChange={(e) => update("email", e.target.value)} placeholder="you@company.com" maxLength={254} />)}
          {field("Phone / WhatsApp / Telegram", <input autoComplete="tel" value={inquiry.phone} onChange={(e) => update("phone", e.target.value)} placeholder="Optional — for fast coordination" maxLength={60} />, true)}
          {field("Organization / brand", <input autoComplete="organization" value={inquiry.organization} onChange={(e) => update("organization", e.target.value)} placeholder="Company, label, or collective" maxLength={160} />, true)}
        </div><p className="inquiry-privacy">We only use these details to respond to your inquiry.</p>
      </>}
    </div>
    <label className="inquiry-honeypot" aria-hidden="true">Leave this field empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
    {error && <p className="inquiry-error" role="alert">{error}</p>}
    <div className="inquiry-actions">{step > 1 ? <button className="inquiry-back" type="button" onClick={back}>← Back</button> : <a href="mailto:hello@shegaevents.com" className="inquiry-direct-email">Prefer to email directly?</a>}{step < 4 ? <button className="inquiry-primary" type="button" onClick={next}>Continue <span aria-hidden="true">→</span></button> : <button className="inquiry-primary" type="submit" disabled={busy}>{busy ? "Sending…" : "Request proposal"} <span aria-hidden="true">↗</span></button>}</div>
  </form>;
}
