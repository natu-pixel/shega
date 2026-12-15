"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ManagedPost } from "@/lib/blog";

export function BlogPreview() {
  const [posts, setPosts] = useState<ManagedPost[]>([]);
  useEffect(() => {
    fetch("/api/posts", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : [])
      .then(setPosts)
      .catch(() => setPosts([]));
  }, []);
  if (!posts.length) return null;
  const [lead, ...more] = posts.slice(0, 3);
  const date = (post: ManagedPost) => post.publishedAt
    ? new Date(post.publishedAt).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })
    : "Latest update";

  return (
    <section id="journal" className="shega-news-section" aria-labelledby="news-title">
      <div className="shega-container">
        <div className="shega-news-masthead"><span>SHEGA EVENTS&nbsp; / &nbsp;NEWSROOM</span><span>ADDIS ABABA · ETHIOPIA</span></div>
        <div className="shega-news-heading">
          <div><p className="shega-services-kicker">LATEST UPDATES</p><h2 id="news-title">The latest<br />from Shega.</h2></div>
          <Link href="/blog" className="shega-news-all">All news <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="shega-news-layout">
          <Link className="shega-news-lead" href={`/blog/${lead.slug}`}>
            <div className="shega-news-lead-image" style={{ backgroundImage: `url("${lead.image}")` }} />
            <div className="shega-news-lead-copy"><small>{date(lead)} &nbsp;·&nbsp; {lead.author}</small><h3>{lead.title}</h3><p>{lead.excerpt}</p><span>Read the story&nbsp; ↗</span></div>
          </Link>
          <div className="shega-news-rail">
            {more.map((post, index) => <Link className="shega-news-item" href={`/blog/${post.slug}`} key={post.slug}>
              <span className="shega-news-number">0{index + 2}</span><div className="shega-news-thumb" style={{ backgroundImage: `url("${post.image}")` }} />
              <div><small>{date(post)}</small><h3>{post.title}</h3><span>Read more ↗</span></div>
            </Link>)}
          </div>
        </div>
      </div>
    </section>
  );
}
