import type { Metadata } from "next";
import { absUrl } from "@/lib/site-link";
import { getPage } from "@/lib/content";
import { getAllSettings } from "@/lib/settings-server";
import { BlockRenderer } from "@/components/site/blocks";
import TrinityWorldHost from "@/components/tw/TrinityWorldHost";
import type { Block, LifeBlock, WebinarBlock } from "@/lib/blocks";
import { homeVideos, homeWebinars } from "@/lib/seed-content";
import RealStories from "@/components/site/RealStories";
import "@/styles/tw-site.css";
import "@/styles/tw-boarding-pass.css";

export async function generateMetadata(): Promise<Metadata> {
  const [p, s] = await Promise.all([getPage("home"), getAllSettings()]);
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  // og:image must be absolute — WhatsApp and Facebook will not resolve a relative path.
  const image = absUrl(p?.ogImage || s.site.logo, base);
  return {
    title: { absolute: p?.seoTitle || p?.title || "Home" },
    description: p?.seoDesc ?? undefined,
    alternates: { canonical: `${base}/` },
    openGraph: { images: [image] },
    twitter: { card: "summary_large_image", images: [image] },
  };
}

/* The home page's webinar slider is the `webinar` block of the "home" page in /admin (so the owner edits its heading, dates, posters and
   links there); it is always drawn as the slider. Pages saved before that block was converted, or a database without the block, fall back to
   the seeded schedule. A block with no webinars simply hides the section. */
function homeWebinarBlock(blocks?: Block[]): WebinarBlock {
  const b = blocks?.find((x): x is WebinarBlock => x.type === "webinar");
  return b ? { ...b, layout: "carousel" } : homeWebinars;
}

export default async function HomePage() {
  const [page, settings] = await Promise.all([getPage("home"), getAllSettings()]);
  /* Settings → Home page → "Use the Trinity World home page". On, the globe-and-flight
     experience replaces the blocks entirely. The header and footer come from the layout, the
     same two every other page gets — they wear the drop-in's design site-wide now, so there is
     nothing for this page to bring of its own. Off, none of it is loaded. */
  if (settings.world.enabled) {
    return (
      <>
        {/* The drop-in's CSS names Sora; the site's heading face is Poppins, so without this
            every heading in it falls back. */}
        <link href="https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&display=swap" rel="stylesheet" />
        {/* The two student videos (the founder's video is on the About page). They sit inside the world, between its testimonials and its
            closing "Book your free counselling session" boarding pass, so the booking card is the last thing before the footer — see
            `below` in TrinityWorldHost. */}
        {/* SEO: the 3D home has no heading of its own, so the page's one <h1> is here, visually hidden (the visible words are in the world). */}
        <h1 style={{ position: "absolute", width: 1, height: 1, margin: -1, padding: 0, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap", border: 0 }}>Study Abroad Consultants in Mumbai for Indian Students</h1>
        <TrinityWorldHost world={settings.world} hidden={settings.nav.hiddenDestinations} life={page?.blocks.find((x): x is LifeBlock => x.type === "life")} webinars={<BlockRenderer blocks={[homeWebinarBlock(page?.blocks)]} ctx={{ settings }} />} below={<><BlockRenderer blocks={[homeVideos]} ctx={{ settings }} /><RealStories /></>} />
      </>
    );
  }

  if (!page) return <section className="section"><div className="container"><p className="lead">Home page not configured. Run the seed.</p></div></section>;
  return <BlockRenderer blocks={page.blocks} ctx={{ settings }} />;
}
