"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSiteLanguage } from "@/components/language-provider";
import "./Navbar.css";

export type NavLink = {
  label: string;
  href: string;
};

type Props = {
  links?: NavLink[];
  ctaLabel?: string;
  ctaHref?: string;
};

const DEFAULT_LINKS: NavLink[] = [
  { label: "Home", href: "#experience" },
  { label: "About", href: "#about" },
  { label: "Events", href: "#events" },
  { label: "Blog", href: "#journal" },
  { label: "Upcoming", href: "#upcoming" },
  { label: "Gallery", href: "/gallery" },
  { label: "Contact", href: "#contact" },
];

const AMHARIC_LABELS = ["መነሻ", "ስለ እኛ", "ዝግጅቶች", "ዜና", "ቀጣይ", "ጋለሪ", "ያግኙን"];

export default function Navbar({
  links = DEFAULT_LINKS,
  ctaLabel = "Let’s talk",
  ctaHref = "#contact",
}: Props) {
  const pathname = usePathname();
  const { language, setLanguage } = useSiteLanguage();
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState(
    pathname === "/gallery" ? "/gallery" : (links[0]?.href ?? ""),
  );

  const translatedLinks =
    language === "am"
      ? links.map((link, index) => ({
          ...link,
          label: AMHARIC_LABELS[index] ?? link.label,
        }))
      : links;

  const translatedCta = language === "am" ? "ያነጋግሩን" : ctaLabel;

  useEffect(() => {
    if (pathname !== "/") return;

    const elements = links
      .filter((link) => link.href.startsWith("#"))
      .map((link) => document.querySelector(link.href))
      .filter((el): el is Element => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(`#${entry.target.id}`);
          }
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [links, pathname]);

  const hrefFor = (href: string) =>
    pathname !== "/" && href.startsWith("#") ? `/${href}` : href;

  return (
    <nav
      className={`shega-nav${open ? " open" : ""}`}
      aria-label={language === "am" ? "ዋና ማውጫ" : "Primary"}
    >
      <Link className="shega-nav__logo" href="/" onClick={() => setOpen(false)}>
        SHEGA
      </Link>

      <div className="shega-nav__links">
        {translatedLinks.map((link) => {
          const isActive =
            pathname === "/gallery" ? link.href === "/gallery" : activeId === link.href;
          return (
            <a
              key={`${link.label}-${link.href}`}
              href={hrefFor(link.href)}
              className={isActive ? "is-active" : undefined}
              onClick={() => setOpen(false)}
            >
              {link.label}
            </a>
          );
        })}
      </div>

      <button
        className="shega-nav__btn shega-nav__lang"
        type="button"
        onClick={() => setLanguage(language === "en" ? "am" : "en")}
        aria-label={language === "en" ? "አማርኛ" : "English"}
      >
        {language === "en" ? "አማ" : "EN"}
      </button>

      <a
        className="shega-nav__btn shega-nav__talk"
        href={hrefFor(ctaHref)}
        onClick={() => setOpen(false)}
      >
        {translatedCta}
      </a>

      <button
        className="shega-nav__btn shega-nav__menu"
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        {language === "am" ? "ማውጫ" : "Menu"}
      </button>
    </nav>
  );
}
