"use client";
import { useEffect, useRef, useState } from "react";
import type { Reel } from "@/lib/instagram";
import "@/styles/real-stories.css";

/* Home "Real Stories": the reels in a slow, endless strip that moves on its own (two copies of the list side by side, so the loop has no seam).
   It pauses while the pointer is over it, while a reel is playing, and for visitors who prefer reduced motion (they get a plain swipeable row).
   - A reel with a video FILE plays on the site by itself, muted, while it is on screen (a mute switch per card; a tap pauses or resumes).
   - A reel that only has an Instagram ADDRESS uses Instagram's own player, cropped so its header and likes are hidden. Instagram does not let any
     site autoplay that player, so it starts on a tap — and the strip holds still while it plays.
   The player is only mounted while its card is near the screen (a strip of eleven reels would otherwise load twenty-two Instagram players). */
const MAX = 12;

/* Instagram serves these photos at 1638x2048 (~500 KB each); the cards show them at about 260x320. Going through
   the Next image optimiser (WebP, 640 px wide, cached for 30 days) cuts the five visible photos from ~2.4 MB to a
   few hundred KB. Only Instagram/Facebook CDN hosts, which next.config.ts allow-lists; anything else, and any
   failure of the optimiser, falls back to the original address (see onError below). */
const igThumb = (u: string) => {
  try {
    const h = new URL(u).hostname;
    if (!/(^|\.)(cdninstagram\.com|fbcdn\.net)$/.test(h)) return u;
    return `/_next/image?url=${encodeURIComponent(u)}&w=640&q=60`;
  } catch { return u; }
};
const DIRECTION: "ltr" | "rtl" = "ltr"; // "ltr": cards travel from the left towards the right

function Pill({ r, hidden }: { r: Reel; hidden: boolean }) {
  return (
    <a className="rs__pill" href={r.permalink} target="_blank" rel="noopener noreferrer" tabIndex={hidden ? -1 : undefined} aria-label="Open this reel on Instagram">
      <span className="rs__ava"><i className="fab fa-instagram" aria-hidden="true" /></span>
      <span className="rs__who">Trinity Study Abroad</span>
      <span className="rs__go"><i className="fas fa-external-link-alt" aria-hidden="true" /></span>
    </a>
  );
}

function EmbedCard({ r, active, onPlay, hidden }: { r: Reel; active: boolean; onPlay: () => void; hidden: boolean }) {
  const box = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "0px 360px 0px 360px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <figure ref={box} className={`rs__card rs__card--embed${active ? " is-on" : ""}`} aria-hidden={hidden || undefined}>
      {near || active ? (
        <iframe src={r.src} title="Trinity Study Abroad reel on Instagram" scrolling="no" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox" tabIndex={hidden ? -1 : undefined} />
      ) : null}
      {!active ? (
        <button type="button" className="rs__tap" aria-label="Play this reel" tabIndex={hidden ? -1 : undefined} onClick={onPlay}>
          <span className="rs__badge"><i className="fab fa-instagram" aria-hidden="true" />Reel</span>
          <span className="rs__play"><i /></span>
        </button>
      ) : null}
      {!active ? <Pill r={r} hidden={hidden} /> : null}
    </figure>
  );
}

export default function RealStoriesView({ reels }: { reels: Reel[] }) {
  const sec = useRef<HTMLElement>(null);
  const list = reels.slice(0, MAX);
  const [act, setAct] = useState<string | null>(null); // key of the embedded reel being played
  const [sound, setSound] = useState<Record<string, boolean>>({});
  const [paused, setPaused] = useState<Record<string, boolean>>({});

  /* Video files autoplay while on screen. */
  useEffect(() => {
    const root = sec.current;
    if (!root) return;
    const vids = Array.from(root.querySelectorAll("video"));
    if (!vids.length) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        const v = e.target as HTMLVideoElement;
        if (e.isIntersecting && !v.dataset.hand) v.play().catch(() => {});
        else v.pause();
      });
    }, { threshold: 0.6 });
    vids.forEach((v) => io.observe(v));
    return () => io.disconnect();
  }, [reels]);

  /* The card nearest the middle grows a little (spotlight); the others taper off. */
  useEffect(() => {
    const root = sec.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const stage = root.querySelector<HTMLElement>(".rs__stage");
    if (!stage) return;
    const cards = Array.from(root.querySelectorAll<HTMLElement>(".rs__track > .rs__card"));
    let raf = 0;
    const tick = () => {
      const sr = stage.getBoundingClientRect();
      const mid = sr.left + sr.width / 2;
      for (const c of cards) {
        const r = c.getBoundingClientRect();
        const d = Math.abs(r.left + r.width / 2 - mid) / (r.width * 1.3);
        const k = Math.max(0, 1 - d);
        c.style.setProperty("--k", k.toFixed(3));
        c.style.zIndex = k > 0.5 ? "2" : "";
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reels]);

  /* Arrows: slide the strip by about one card (dir -1 = back to the left, 1 = on to the right) by moving the running animation; with reduced motion the row is scrolled instead. */
  const nudge = (dir: 1 | -1) => {
    const track = sec.current?.querySelector<HTMLElement>(".rs__track");
    const first = track?.querySelector<HTMLElement>(".rs__card");
    if (!track || !first) return;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const step = first.offsetWidth + gap;
    const anim = track.getAnimations()[0];
    if (!anim) { track.scrollBy({ left: dir * step, behavior: "smooth" }); return; }
    const dur = Number(anim.effect?.getComputedTiming().duration) || 0;
    const dist = track.offsetWidth / 2 + gap / 2; // the distance one full loop travels
    if (!dur || !dist) return;
    const sign = (DIRECTION === "ltr" ? 1 : -1) * -dir; // content moves right (ltr time forward) when going back
    const from = Number(anim.currentTime) || 0;
    const delta = sign * (step / dist) * dur;
    const t0 = performance.now();
    const run = (now: number) => {
      const p = Math.min(1, (now - t0) / 450);
      const e = 1 - Math.pow(1 - p, 3);
      anim.currentTime = (((from + delta * e) % dur) + dur) % dur + dur;
      if (p < 1) requestAnimationFrame(run);
    };
    requestAnimationFrame(run);
  };

  const tap =(v: HTMLVideoElement, id: string) => {
    if (v.paused) { delete v.dataset.hand; v.play().catch(() => {}); setPaused((p) => ({ ...p, [id]: false })); }
    else { v.dataset.hand = "1"; v.pause(); setPaused((p) => ({ ...p, [id]: true })); }
  };

  const card = (r: Reel, copy: number) => {
    const key = `${r.id}:${copy}`;
    if (r.kind === "image") {
      return (
        <figure key={key} className="rs__card rs__card--post" aria-hidden={copy > 0 || undefined}>
          <a className="rs__shot" href={r.permalink} target="_blank" rel="noopener noreferrer" tabIndex={copy > 0 ? -1 : undefined} aria-label={r.caption || "Open this post on Instagram"}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={igThumb(r.src)}
              alt={r.caption || "Trinity Study Abroad Instagram post"}
              loading="lazy"
              decoding="async"
              onError={(e) => { const el = e.currentTarget; if (el.src !== r.src) el.src = r.src; }}
            />
          </a>
          <Pill r={r} hidden={copy > 0} />
        </figure>
      );
    }
    if (r.kind === "embed") return <EmbedCard key={key} r={r} hidden={copy > 0} active={act === key} onPlay={() => setAct(key)} />;
    return (
      <figure key={key} className="rs__card" aria-hidden={copy > 0 || undefined}>
        <video src={r.src} poster={r.poster || undefined} preload={r.poster ? "none" : "metadata"} playsInline loop muted={!sound[key]} onClick={(e) => tap(e.currentTarget, key)} />
        <span className="rs__badge"><i className="fab fa-instagram" aria-hidden="true" />Reel</span>
        <button type="button" className="rs__mute" aria-label={sound[key] ? "Mute" : "Unmute"} tabIndex={copy > 0 ? -1 : undefined} onClick={() => setSound((m) => ({ ...m, [key]: !m[key] }))}>
          <i className={sound[key] ? "fas fa-volume-up" : "fas fa-volume-mute"} aria-hidden="true" />
        </button>
        <Pill r={r} hidden={copy > 0} />
        {paused[key] ? <span className="rs__play rs__play--idle" aria-hidden="true"><i /></span> : null}
      </figure>
    );
  };

  return (
    <section className={`rs${act ? " rs--hold" : ""}`} aria-labelledby="rs-title" ref={sec}>
      <div className="rs__head">
        <p className="rs__kicker">Real stories</p>
        <h2 className="rs__title" id="rs-title">TSA Stories in Motion</h2>
        <p className="rs__sub">Latest posts from the Trinity community, straight from our Instagram.</p>
      </div>
      <div className="rs__wrap">
        <button type="button" className="rs__arrow rs__arrow--prev" aria-label="Previous posts" onClick={() => nudge(-1)}><i className="fas fa-chevron-left" aria-hidden="true" /></button>
        <div className="rs__stage">
          <div className={`rs__track rs__track--${DIRECTION}`} style={{ ["--n" as string]: list.length }}>
            {list.map((r) => card(r, 0))}
            {list.map((r) => card(r, 1))}
          </div>
        </div>
        <button type="button" className="rs__arrow rs__arrow--next" aria-label="Next posts" onClick={() => nudge(1)}><i className="fas fa-chevron-right" aria-hidden="true" /></button>
      </div>
      <div className="rs__foot">
        {act ? <button type="button" className="rs__resume" onClick={() => setAct(null)}><i className="fas fa-redo-alt" aria-hidden="true" />Back to the strip</button> : <span className="rs__hint">Tap a post to open it on Instagram · the strip pauses when you hover</span>}
        <a className="rs__follow" href="https://www.instagram.com/trinity.study.abroad/" target="_blank" rel="noopener noreferrer"><i className="fab fa-instagram" aria-hidden="true" />Follow @trinity.study.abroad</a>
      </div>
    </section>
  );
}
