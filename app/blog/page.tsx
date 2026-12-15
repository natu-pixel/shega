"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { ManagedPost } from "@/lib/blog";
export default function BlogPage() {
  const [posts, setPosts] = useState<ManagedPost[]>([]);
  useEffect(() => { fetch("/api/posts", { cache: "no-store" }).then((response) => response.ok ? response.json() : []).then(setPosts).catch(() => setPosts([])); }, []);
  return <main className="blog-page shega-news-page"><header className="blog-header"><Link href="/">← Shega Events</Link><p>SHEGA EVENTS&nbsp; / &nbsp;NEWSROOM</p><h1>News &amp;<br />Stories.</h1><span className="news-edition">THE LATEST FROM ADDIS ABABA AND BEYOND</span></header><section className="blog-list">{posts.map((post, index) => <Link href={`/blog/${post.slug}`} className={`blog-list-card ${index === 0 ? "news-list-lead" : ""}`} key={post.slug}><div style={{ backgroundImage: `url("${post.image}")` }} /><article><small>{post.publishedAt ? new Date(post.publishedAt).toLocaleDateString("en", { month: "long", day: "numeric", year: "numeric" }) : "Latest update"} · {post.author}</small><h2>{post.title}</h2><p>{post.excerpt}</p><span>Read news ↗</span></article></Link>)}{!posts.length && <p className="blog-empty">No news published yet. Check back soon for updates from Shega Events.</p>}</section></main>;
}
