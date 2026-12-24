'use client';
import { useEffect, useRef, useState } from 'react';

const PLAY_ONCE = false; // set to true when live
const NAME = 'Shega Events';
const OPEN_AT = 3500;
const OPEN_FOR = 2400;

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

// Full screen with a notched window cut out of the middle
function cut(t: number) {
  const W = window.innerWidth, H = window.innerHeight, cy = H / 2;
  const w = ease(clamp(t / 0.65)) * W * 0.8 + ease(clamp((t - 0.3) / 0.55)) * (W * 0.2 + 180);
  const b = 2 + ease(clamp(t / 0.5)) * 26 + ease(clamp((t - 0.3) / 0.7)) * H;
  const s = b * 0.6;
  const n = Math.min(40, w * 0.1);
  const l = W / 2 - w / 2, r = W / 2 + w / 2;
  return `path(evenodd,"M0 0H${W}V${H}H0Z M${l} ${cy - s}H${l + n}C${l + n * 1.7} ${cy - s} ${l + n * 1.3} ${cy - b} ${l + n * 2} ${cy - b}H${r - n * 2}C${r - n * 1.3} ${cy - b} ${r - n * 1.7} ${cy - s} ${r - n} ${cy - s}H${r}V${cy + s}H${r - n}C${r - n * 1.7} ${cy + s} ${r - n * 1.3} ${cy + b} ${r - n * 2} ${cy + b}H${l + n * 2}C${l + n * 1.3} ${cy + b} ${l + n * 1.7} ${cy + s} ${l + n} ${cy + s}H${l}Z")`;
}

export function SiteLoader() {
  const ref = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (done) return;
    const root = document.documentElement;
    try {
      if (PLAY_ONCE && sessionStorage.getItem('shega-intro')) {
        const id = requestAnimationFrame(() => setDone(true));
        return () => cancelAnimationFrame(id);
      }
    } catch {}
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const id = requestAnimationFrame(() => setDone(true));
      return () => cancelAnimationFrame(id);
    }

    root.classList.add('shega-lock');
    let raf = 0;
    let start: number | undefined;
    const frame = (now: number) => {
      start ??= now;
      const t = (now - start - OPEN_AT) / OPEN_FOR;
      if (t > 0 && ref.current) {
        ref.current.classList.add('open');
        ref.current.style.clipPath = cut(Math.min(t, 1));
      }
      if (t < 1) {
        raf = requestAnimationFrame(frame);
      } else {
        try { sessionStorage.setItem('shega-intro', '1'); } catch {}
        root.classList.remove('shega-lock');
        setDone(true);
      }
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove('shega-lock');
    };
  }, [done]);

  if (done) return null;

  return (
    <div className="so-wrap" onClick={() => setDone(true)}>
      <style>{css}</style>
      <div ref={ref} className="so">
        <svg className="so-lines" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          {[
            'M-20 90H180Q220 90 220 130V200Q220 240 260 240H340',
            'M1220 110H1000Q960 110 960 150V230Q960 270 920 270H860',
            'M-20 520H140Q180 520 180 480V440Q180 400 220 400H300',
            'M1220 560H1060Q1020 560 1020 520V470Q1020 430 980 430H880',
            'M320 720V620Q320 580 360 580H470',
            'M800 -20V60Q800 100 760 100H690',
          ].map((d, i) => <path key={d} d={d} pathLength="1" style={{ animationDelay: `${i * 0.12}s` }} />)}
        </svg>

        <div className="so-logo" role="img" aria-label={NAME}>
          <svg viewBox="115 165 495 280" aria-hidden="true">
            <path className="m0" d="M220 172H240V188L320 224V236H240V248H220V236H140V224L220 188Z" />
            <path className="m1" d="M192 260C150 268 120 300 120 340C120 372 134 400 150 418H170C160 390 156 365 158 335C160 305 172 278 192 260Z" />
            <path className="m2" d="M262 260C306 268 340 300 340 338C340 372 322 400 306 418H290C300 390 304 365 302 335C300 305 286 278 262 260Z" />
            <path className="m3" d="M410 190C428 182 452 182 470 188C510 200 532 232 532 270C532 332 470 378 386 382V418H368V364C442 362 494 320 494 266C494 224 462 198 410 208Z" />
            <text x="398" y="438" textLength="204" lengthAdjust="spacingAndGlyphs">Events</text>
          </svg>
          <span aria-hidden="true">
            {[...NAME].map((c, i) => (
              <i key={i} style={{ animationDelay: `${1.1 + i * 0.09}s` }}>{c === ' ' ? '\u00a0' : c}</i>
            ))}
            <sup>®</sup>
          </span>
        </div>
      </div>

    </div>
  );
}

const css = `
.so-wrap{position:fixed;inset:0;z-index:99999;overflow:hidden;cursor:pointer;color:#1a1815}
.so{position:absolute;inset:0;background:#ede9df;display:flex;align-items:center;justify-content:center}
.so-lines{position:absolute;inset:0;width:100%;height:100%;fill:none;stroke:#1a181522;stroke-width:1.5}
.so-lines path{stroke-dasharray:1;stroke-dashoffset:1;animation:so-draw 2.6s cubic-bezier(.65,0,.35,1) forwards}
.so-logo{position:relative;display:flex;align-items:center;gap:14px;transition:opacity .9s ease,transform 1.2s ease}
.so.open .so-logo{opacity:0;transform:scale(.92)}
.so-logo svg{width:clamp(43px,9.2vw,120px);height:auto;flex:none;overflow:visible;fill:#e4601f}
.so-logo svg path{animation:so-part 1.4s cubic-bezier(.2,.8,.2,1) both}
.so-logo .m0{--f:translateY(-140px);animation-delay:.9s!important}
.so-logo .m1{--f:translateX(-120px) rotate(-25deg);animation-delay:.4s!important}
.so-logo .m2{--f:translateX(120px) rotate(25deg);animation-delay:.55s!important}
.so-logo .m3{--f:rotate(-120deg) scale(.4);animation-delay:1.3s!important}
.so-logo .m1,.so-logo .m2,.so-logo .m3{transform-box:fill-box;transform-origin:center}
.so-logo text{fill:#1a1815;font-family:var(--font-space-grotesk,"Space Grotesk"),"Space Grotesk",system-ui,sans-serif;font-size:62px;font-weight:700;animation:so-fade 1s 2.2s both}
@keyframes so-part{from{opacity:0;transform:var(--f)}}
@keyframes so-fade{from{opacity:0}}
.so-logo span{font-family:var(--font-space-grotesk,"Space Grotesk"),"Space Grotesk",system-ui,sans-serif;font-size:clamp(24px,5.2vw,68px);font-weight:700;line-height:1;text-transform:uppercase;letter-spacing:-.05em;white-space:nowrap}
.so-logo i{display:inline-block;font-style:normal;transform-origin:50% 100%;animation:so-letter 1.2s cubic-bezier(.3,.7,.3,1) both}
.so-logo sup{font-size:.28em;vertical-align:top;letter-spacing:0;animation:so-pop .9s 2.5s both}
@keyframes so-draw{to{stroke-dashoffset:0}}
@keyframes so-pop{from{transform:scale(0)}}
@keyframes so-letter{0%{opacity:0;transform:perspective(400px) translateY(1em) rotateX(-100deg) scale(.4);filter:blur(8px);color:#e4601f}55%{opacity:1;filter:blur(0);transform:perspective(400px) translateY(-.22em) rotateX(20deg) scale(1.15);color:#e4601f}78%{transform:perspective(400px) translateY(.06em) rotateX(-8deg) scale(.97)}100%{opacity:1;transform:none;color:#1a1815}}
`;
