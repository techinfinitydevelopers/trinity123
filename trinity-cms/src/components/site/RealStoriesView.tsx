"use client";
import { useEffect, useRef, useState } from "react";
import type { Reel } from "@/lib/instagram";
import "@/styles/real-stories.css";

/* The latest reels in a grid: five across on a desktop, three on a tablet, two on a phone.
   Reels that have a video file play on the site by themselves, muted, while they are on screen, and pause when they
   scroll away (a mute switch on each card turns the sound on; a tap pauses or resumes). A reel that only has an
   Instagram address is shown with Instagram's own player, cropped so its header and likes are not visible; Instagram's
   player cannot autoplay, so it starts on a tap. No captions, no counts. */
export default function RealStoriesView({ reels }: { reels: Reel[] }) {
  const sec = useRef<HTMLElement>(null);
  const [act, setAct] = useState<string | null>(null); // embedded reel whose player has been activated
  const [sound, setSound] = useState<Record<string, boolean>>({}); // reels whose sound is on
  const [paused, setPaused] = useState<Record<string, boolean>>({}); // reels the visitor paused by hand

  /* Autoplay while on screen. */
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

  const tap = (v: HTMLVideoElement, id: string) => {
    if (v.paused) { delete v.dataset.hand; v.play().catch(() => {}); setPaused((p) => ({ ...p, [id]: false })); }
    else { v.dataset.hand = "1"; v.pause(); setPaused((p) => ({ ...p, [id]: true })); }
  };

  return (
    <section className="rs" aria-labelledby="rs-title" ref={sec}>
      <div className="rs__head">
        <p className="rs__kicker">Real stories</p>
        <h2 className="rs__title" id="rs-title">Watch real student stories</h2>
        <p className="rs__sub">Reels from the Trinity community, straight from our Instagram.</p>
      </div>
      <div className="rs__grid">
        {reels.slice(0, 5).map((r) => r.kind === "embed" ? (
          <figure key={r.id} className="rs__card rs__card--embed">
            <iframe src={r.src} title="Trinity Study Abroad reel on Instagram" loading="lazy" scrolling="no" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox" />
            {act !== r.id ? <button type="button" className="rs__tap" aria-label="Play this reel" onClick={() => setAct(r.id)}><span className="rs__play"><i /></span></button> : null}
          </figure>
        ) : (
          <figure key={r.id} className="rs__card">
            <video
              src={r.src}
              poster={r.poster || undefined}
              preload={r.poster ? "none" : "metadata"}
              playsInline
              loop
              muted={!sound[r.id]}
              onClick={(e) => tap(e.currentTarget, r.id)}
            />
            <button type="button" className="rs__mute" aria-label={sound[r.id] ? "Mute" : "Unmute"} onClick={() => setSound((m) => ({ ...m, [r.id]: !m[r.id] }))}>
              <i className={sound[r.id] ? "fas fa-volume-up" : "fas fa-volume-mute"} aria-hidden="true" />
            </button>
            {paused[r.id] ? <span className="rs__play rs__play--idle" aria-hidden="true"><i /></span> : null}
          </figure>
        ))}
      </div>
      <a className="rs__follow" href="https://www.instagram.com/trinity.study.abroad/" target="_blank" rel="noopener noreferrer"><i className="fab fa-instagram" aria-hidden="true" />Follow @trinity.study.abroad</a>
    </section>
  );
}
