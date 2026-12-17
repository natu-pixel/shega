"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import "../admin.css";

type InquiryRow = { reference: string; experience_type: string; name: string; email: string; created_at: string; data: Record<string, unknown> };

export default function InquiriesPage() {
  const [rows, setRows] = useState<InquiryRow[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch("/api/admin/inquiries", { cache: "no-store" }).then(async (response) => {
      if (!response.ok) throw new Error(response.status === 401 ? "Sign in at the content studio to view private inquiries." : "Could not load inquiries.");
      setRows(await response.json() as InquiryRow[]);
    }).catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Could not load inquiries.")).finally(() => setLoading(false));
  }, []);
  return <main className="admin-page">
    <header className="admin-topbar"><Link href="/admin" className="admin-brand"><span className="admin-brand-mark">S</span><span>SHEGA <i>CONTENT STUDIO</i></span></Link><div><Link href="/admin">Events</Link><Link href="/admin/blog">Manage blog</Link><a href="/" target="_blank" rel="noreferrer">View site ↗</a></div></header>
    <section className="admin-inquiries-page"><span className="admin-kicker">PRODUCTION LEADS</span><h1>Project inquiries</h1><p>New briefs submitted through the website.</p>
      {loading && <p>Loading inquiries…</p>}{error && <div className="admin-alert">{error} <Link href="/admin">Go to sign in</Link></div>}
      {!loading && !error && !rows.length && <div className="admin-inquiry-empty">No inquiries yet. New submissions will appear here.</div>}
      <div className="admin-inquiry-list">{rows.map((row) => <article className="admin-inquiry-card" key={row.reference}>
        <div className="admin-inquiry-card-top"><span className="admin-kicker">{row.experience_type}</span><span>{new Date(`${row.created_at.replace(" ", "T")}Z`).toLocaleString()}</span></div>
        <h2>{String(row.data.projectTitle || row.experience_type)}</h2><p className="admin-inquiry-contact"><strong>{row.name}</strong> · <a href={`mailto:${row.email}`}>{row.email}</a>{row.data.phone ? ` · ${row.data.phone}` : ""}{row.data.organization ? ` · ${row.data.organization}` : ""}</p>
        <div className="admin-inquiry-facts">{[["Location", row.data.city], ["Timing", row.data.dateWindow], ["Attendance", row.data.attendance], ["Budget", row.data.budget ? `${row.data.budget} ${row.data.currency}` : ""]].filter(([, value]) => value).map(([label, value]) => <span key={String(label)}><small>{String(label)}</small>{String(value)}</span>)}</div>
        {!!row.data.priorities && Array.isArray(row.data.priorities) && row.data.priorities.length > 0 && <p className="admin-inquiry-priorities">{row.data.priorities.join(" · ")}</p>}
        {Boolean(row.data.notes) && <p className="admin-inquiry-notes">{String(row.data.notes)}</p>}<small className="admin-inquiry-reference">{row.reference}</small>
      </article>)}</div>
    </section>
  </main>;
}
