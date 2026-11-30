import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCountry, getCountries, getHiddenDestinations, getHomeWebinar } from "@/lib/content";
import { Webinar } from "@/components/site/blocks/Webinar";
import { getSetting } from "@/lib/settings-server";
import { isHiddenDestination } from "@/lib/hidden-destinations";
import CountryPage from "@/components/site/CountryPage";

type Props = { params: Promise<{ slug: string }> };
const base = () => process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
/** JSON.stringify does not escape "<", so a title containing </script> would break out of the tag. */
const jsonLd = (o: unknown) => JSON.stringify(o).replace(/</g, "\\u003c");

export async function generateStaticParams() {
  const all = await getCountries().catch(() => []);
  return all.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = await getCountry(slug);
  if (!c) return {};
  const title = c.seoTitle || `Study in ${c.name} — Cost, Requirements, Visa & Scholarships`;
  /* A title set in the admin / by the SEO team is the whole title: no " | Trinity Study Abroad" after it. */
  const metaTitle = c.seoTitle ? { absolute: c.seoTitle } : title;
  const description = c.seoDesc || `Study in ${c.name} from India: tuition and living costs, admission requirements, scholarships, visa process and post-study work options — guided by Trinity Study Abroad.`;
  return { title: metaTitle, description, alternates: { canonical: `${base()}/destinations/${c.slug}` }, openGraph: { title, description, images: c.img ? [c.img] : undefined } };
}

export default async function DestinationPage({ params }: Props) {
  const { slug } = await params;
  const [c, all, contact, hidden, webinar] = await Promise.all([getCountry(slug), getCountries(), getSetting("contact"), getHiddenDestinations(), getHomeWebinar()]);
  if (!c || !c.isActive || isHiddenDestination(hidden, c.slug)) notFound();
  const others = all.filter((x) => x.code !== c.code).slice(0, 6);
  const url = `${base()}/destinations/${c.slug}`;
  const faq = c.faq as { q: string; a: string }[];
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Article", headline: `Study in ${c.name} — cost, requirements, visa and scholarships`, description: c.intro, url, inLanguage: "en-IN", dateModified: c.updatedAt.toISOString(), image: c.img ? `${base()}${c.img}` : undefined, publisher: { "@id": `${base()}/#org` } },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${base()}/` },
        { "@type": "ListItem", position: 2, name: "Study Destinations", item: `${base()}/why-study-abroad` },
        { "@type": "ListItem", position: 3, name: `Study in ${c.name}`, item: url },
      ] },
      ...(faq.length ? [{ "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }] : []),
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ld) }} />
      <CountryPage c={c} others={others} contact={contact} webinars={<Webinar b={webinar} />} />
    </>
  );
}
