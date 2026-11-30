import type { ReactNode } from "react";
import type { Metadata } from "next";
import "@/styles/site.css";
import "@/styles/canvas.css";
import "@/styles/chat.css";
/* Last, deliberately. This is the Trinity World chrome re-skin, and it is meant to be the final
   word on the header and the footer — it wins by source order rather than by piling on
   !important. It sat between site.css and canvas.css at first, and canvas.css then painted
   `.nav__links .cv-ddbtn{color:var(--text)}` over it: the three nav items that have dropdowns —
   Study Destinations, Services, Resources — came out #333 on a dark glass pill while every
   plain link beside them was white. */
import "@/styles/tw-chrome.css";
import { getAllSettings } from "@/lib/settings-server";
import { getCountries } from "@/lib/content";
import { HiddenDestinationsProvider } from "@/components/site/HiddenDestinations";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import SiteScripts from "@/components/site/SiteScripts";
import Analytics from "@/components/site/Analytics";
import ThemeStyle, { fontHref } from "@/components/site/ThemeStyle";
import ChatWidget from "@/components/site/ChatWidget";
import Preloader from "@/components/site/Preloader";
import OrgSchema from "@/components/site/OrgSchema";

/* Every page under this layout reads its settings, nav and footer from the database, so there is
   nothing to gain from prerendering them — and the build host cannot reach the database, which
   made `generateMetadata` fail there. Rendering per request is also what a CMS wants: an admin
   edit shows up immediately. `unstable_cache` still keeps the query count down. */
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getAllSettings();
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
    title: { default: `${s.site.siteName} - ${s.site.tagline}`, template: `%s | ${s.site.siteName}` },
    icons: { icon: s.site.logo },
    openGraph: { type: "website", siteName: s.site.siteName },
    /* Google Search Console ownership check (SEO team). Next puts it in <head> on every page. */
    verification: { google: "Lr-wm831PPhFYws_3hyaHrC7k7HAPZ2AS23IxE8mzio" },
  };
}

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const [settings, destinations] = await Promise.all([getAllSettings(), getCountries().catch(() => [])]);
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link href={fontHref(settings.theme)} rel="stylesheet" />
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.4/css/all.min.css" />
      {/* The hand the preloader writes the company name with. It sits here rather than inside
          <Preloader>, where React left it in the body instead of hoisting it: the overlay starts
          animating before anything hydrates, so the face has to be requested with the document. */}
      <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&display=swap" rel="stylesheet" />
      {/* Before the first paint, not after hydration: this marks the document for anyone who has
          already seen the preloader so the CSS can hide it, and a returning visitor never catches
          a frame of it. It has to be inline and blocking for that — a React effect runs too late,
          and the overlay is in the server HTML by necessity (otherwise a first visit would show
          the page first and the loader second). Wrapped in try/catch because a private window
          throws on localStorage, and the only cost of that is seeing the loader again. */}
      <script
        dangerouslySetInnerHTML={{
          __html: `try{if(localStorage.getItem("tw:preloaded"))document.documentElement.setAttribute("data-preloaded","1")}catch(e){}`,
        }}
      />
      <Preloader logo={settings.site.logo} name={settings.site.siteName} tagline={settings.site.tagline} />
      <ThemeStyle t={settings.theme} />
      <OrgSchema site={settings.site} contact={settings.contact} />
      <Header nav={settings.nav} contact={settings.contact} site={settings.site} labels={settings.labels.header} destinations={destinations} />
      <HiddenDestinationsProvider hidden={settings.nav.hiddenDestinations}><main id="main">{children}</main></HiddenDestinationsProvider>
      <Footer nav={settings.nav} contact={settings.contact} site={settings.site} footer={settings.footer} destinations={destinations} />
      {settings.chatbot.enabled ? <ChatWidget cfg={settings.chatbot} contact={settings.contact} /> : null}
      <SiteScripts />
      <Analytics />
    </>
  );
}
