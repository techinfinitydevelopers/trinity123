import { getReels, type Reel } from "@/lib/instagram";
import RealStoriesView from "./RealStoriesView";
import InstagramEmbed from "./InstagramEmbed";
import { REEL_FILES, REEL_LINKS } from "@/lib/real-stories-reels";

/* Home page "Real Stories": the Instagram account's latest 5 reels, in a grid. Renders nothing until the token is set
   (set DEV_REELS=1 in development to preview with the local student clips). Without a token the section is Instagram's own profile embed. */
const DEV_SAMPLE: Reel[] = [1, 3, 4, 2].map((n) => ({ id: `dev-${n}`, kind: "video" as const, src: `/tw/voices/voice-${n}.mp4`, poster: `/tw/voices/thumb-${n}.jpg`, permalink: "https://www.instagram.com/trinity.study.abroad/", caption: "" }));

export default async function RealStories() {
  let reels = await getReels(12);
  if (!reels.length && process.env.DEV_REELS === "1") reels = DEV_SAMPLE;
  if (!reels.length) reels = REEL_FILES.slice(0, 12).map((f, i) => ({ id: `file-${i}`, kind: "video" as const, src: f.src, poster: f.poster ?? "", permalink: "https://www.instagram.com/trinity.study.abroad/", caption: "" }));
  if (!reels.length) {
    reels = REEL_LINKS.slice(0, 12).map((u) => u.match(/\/(?:reel|reels|p)\/([A-Za-z0-9_-]+)/)?.[1]).filter((c): c is string => !!c)
      .map((c) => ({ id: c, kind: "embed" as const, src: `https://www.instagram.com/reel/${c}/embed/`, poster: "", permalink: `https://www.instagram.com/reel/${c}/`, caption: "" }));
  }
  if (!reels.length) return <InstagramEmbed />;
  return <RealStoriesView reels={reels} />;
}
