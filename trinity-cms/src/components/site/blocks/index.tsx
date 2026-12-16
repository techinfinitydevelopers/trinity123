import type { Block } from "@/lib/blocks";
import type { SettingsMap } from "@/lib/settings";
import { Hero, PageHero } from "./Hero";
import { Band, Usp, LeadFormSection, WorldMapSection, CoursesSection, Stats, Cta, Countries, Offer, RichText } from "./Common";
import { About, Steps, Universities } from "./Home";
import { Journey, Testimonials, Intro, FeatureCards, Services, Contact } from "./Pages";
import { Faq } from "./Faq";
import { BlogList } from "./BlogList";
import Campus from "./Campus";
import { Webinar } from "./Webinar";
import { EventsGallery } from "./EventsGallery";
import Vision from "./Vision";
import Videos from "./Videos";
import { Segments, Roadmap } from "./Segments";

export type RenderCtx = { settings: SettingsMap; searchParams?: Record<string, string | undefined> };

/* `lead`: first section of a page with no hero block, so its heading is drawn as the page's <h1> (same look). */ function renderBlock(b: Block, ctx: RenderCtx, lead = false) {
  const contact = ctx.settings.contact;
  switch (b.type) {
    case "hero": return <Hero b={b} contact={contact} />;
    case "pageHero": return <PageHero b={b} contact={contact} />;
    case "band": return <Band b={b} />;
    case "usp": return <Usp b={b} />;
    case "leadForm": return <LeadFormSection b={b} />;
    case "worldMap": return <WorldMapSection b={b} />;
    case "campus": return <Campus b={b} />;
    case "webinar": return <Webinar b={b} />;
    case "events": return <EventsGallery b={b} />;
    case "vision": return <Vision b={b} />;
    case "segments": return <Segments b={b} />;
    case "courses": return <CoursesSection b={b} />;
    case "about": return <About b={b} contact={contact} site={ctx.settings.site} h1={lead} />;
    case "offer": return <Offer b={b} contact={contact} />;
    case "steps": return <Steps b={b} contact={contact} />;
    case "countries": return <Countries b={b} contact={contact} />;
    case "universities": return <Universities b={b} contact={contact} />;
    case "stats": return <Stats b={b} />;
    case "cta": return <Cta b={b} contact={contact} />;
    case "faq": return <Faq b={b} contact={contact} avatar={ctx.settings.labels.common.avatarImage1} />;
    case "journey": return <Journey b={b} />;
    case "roadmap": return <Roadmap b={b} />;
    case "videos": return <Videos b={b} />;
    case "testimonials": return <Testimonials b={b} h1={lead} />;
    case "intro": return <Intro b={b} />;
    case "featureCards": return <FeatureCards b={b} />;
    case "services": return <Services b={b} contact={contact} h1={lead} />;
    case "contact": return <Contact b={b} contact={contact} />;
    case "blogList": return <BlogList b={b} tag={ctx.searchParams?.tag} />;
    case "richText": return <RichText b={b} />;
    default: return null;
  }
}

export function BlockRenderer({ blocks, ctx }: { blocks: Block[]; ctx: RenderCtx }) {
  const hasHero = Array.isArray(blocks) && blocks.some((x) => x && (x.type === "hero" || x.type === "pageHero"));
  return (
    <>
      {(Array.isArray(blocks) ? blocks : []).map((b, i) => {
        // One malformed section — e.g. an array the owner emptied in the editor — must not
        // blank the entire page. Skip it and keep the rest of the site rendering.
        if (!b || typeof b !== "object" || !b.type) return null;
        try {
          return <BlockBoundary key={`${b.type}-${i}`}>{renderBlock(b, ctx, i === 0 && !hasHero)}</BlockBoundary>;
        } catch (err) {
          console.error(`[block] "${b.type}" at index ${i} failed to render`, err);
          return null;
        }
      })}
    </>
  );
}

/** Async blocks (BlogList) throw during streaming, not during the synchronous call above,
    so they get a Suspense-compatible boundary of their own. */
function BlockBoundary({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
