import type { NextConfig } from "next";

/* Baseline security headers. The site embeds a Google Maps iframe and loads Font Awesome
   from cdnjs and fonts from Google, so the CSP has to allow those origins explicitly. */
const csp = [
  "default-src 'self'",
  // Next injects inline bootstrap scripts; 'unsafe-inline' is required for the App Router.
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.clarity.ms https://*.clarity.ms",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com",
  "font-src 'self' https://fonts.gstatic.com https://cdnjs.cloudflare.com data:",
  "img-src 'self' data: blob: https:",
  /* Instagram's video files (Real Stories) are served from its own CDN. */
  "media-src 'self' https:",
  /* `blob:` is for three.js: GLTFLoader turns a model's embedded textures into blob URLs and
     fetches them back, so without it the aircraft on /home-v4 loads untextured. */
  "connect-src 'self' blob: https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.clarity.ms https://c.bing.com",
  /* `'self'` is what lets the dashboard frame the live preview of a page. Without it the
     preview pane just renders blank — `frame-ancestors` allows the framing, but `frame-src`
     governs what the admin page itself may load in a frame. */
  "frame-src 'self' https://www.instagram.com https://www.google.com https://maps.google.com https://www.youtube-nocookie.com",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const nextConfig: NextConfig = {
  /* The home landing photo comes from Unsplash; the optimiser re-encodes it as WebP at the size the
     screen needs (see tw-chrome.css) instead of the phone downloading a 2000 px JPEG. */
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      /* Real Stories: Instagram post photos, resized by the optimiser instead of shipping 1638x2048 originals. */
      { protocol: "https", hostname: "**.cdninstagram.com" },
      { protocol: "https", hostname: "**.fbcdn.net" },
    ],
    qualities: [60, 75],
    minimumCacheTTL: 2592000,
  },
  /* The UAE page used to live at /destinations/dubai; old links and search results keep working. */
  async redirects() {
    return [
      { source: "/destinations/dubai", destination: "/destinations/uae", permanent: true },
      /* Webinars and Events are one page now; Resources and Brochure no longer exist. */
      ...["/webinars", "/events", "/resources", "/brochure"].map((source) => ({ source, destination: "/webinars-events", permanent: true })),
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
        ],
      },
      /* The Trinity World assets are a fixed drop-in: the globe textures, the aircraft and
         the campus photos never change under the same file name. Next serves everything in
         public/ with `max-age=0`, so on the home page every repeat visit re-validated close
         to half a megabyte before the globe could draw. A month is long enough to matter and
         short enough that swapping a campus photo still reaches people without a rename. */
      {
        source: "/tw/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }],
      },
      /* Flags, country photos, logos and uploaded files keep their name for good, but Next serves
         public/ with `max-age=0`, so every repeat visit re-checked each one. A month, revalidating in
         the background, keeps return visits and page-to-page navigation off the network. */
      {
        source: "/assets/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }],
      },
      {
        source: "/uploads/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }],
      },
      // The dashboard must never be framed, and must never be cached by a shared proxy.
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Cache-Control", value: "no-store, max-age=0" },
        ],
      },
    ];
  },
};

export default nextConfig;
