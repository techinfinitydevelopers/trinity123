import Script from "next/script";

/* Tracking tags from the SEO team: Google Tag Manager / GA4 (container GTM-NVXWBF5P) and Microsoft Clarity.
   They live in the PUBLIC layout only, so every visitor page carries them once, and the admin panel (staff visits,
   students' names and chats on screen) does not. Loaded with lazyOnload (after the window load event, when the browser is idle) so they never compete with the 3D home page for the main thread. The dataLayer stays afterInteractive: it is tiny and must exist first.

   Only on the live site: a developer on localhost would otherwise add visits to the real reports. To test the tags
   locally set ANALYTICS_IN_DEV=1. The dataLayer is set up first, then GTM loads. The `gtm.start` push is what Google's
   own snippet does, and what makes a tag with an "All Pages / Page View" trigger fire. The Search Console
   verification meta tag is in the layout's metadata, and the CSP in next.config.ts allows these hosts. */
export default function Analytics() {
  if (process.env.NODE_ENV !== "production" && process.env.ANALYTICS_IN_DEV !== "1") return null;
  return (
    <>
      <Script id="gtm-datalayer" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());window.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});`}
      </Script>
      <Script id="gtm" src="https://www.googletagmanager.com/gtm.js?id=GTM-NVXWBF5P" strategy="lazyOnload" />
      <Script id="clarity" strategy="lazyOnload">
        {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","zi0sw0bff0");`}
      </Script>
    </>
  );
}
