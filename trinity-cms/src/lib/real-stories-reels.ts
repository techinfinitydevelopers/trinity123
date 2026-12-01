/* The reels shown in "Real Stories" while no Instagram account is connected (Admin → Instagram). Up to five.

   1. REEL_FILES: the reels' video files, kept on the site (copy each .mp4 into public/reels/ and list it here).
      These autoplay on the site, muted, while on screen. This is the best option without a connection.
   2. REEL_LINKS: reel addresses (Instagram: open the reel, Share, Copy link). They are shown with Instagram's own
      player, which cannot autoplay, so a visitor taps to play. Only used when REEL_FILES is empty.

   Once an account is connected, its latest reels replace both lists. */
export const REEL_FILES: { src: string; poster?: string }[] = [
  // { src: "/reels/reel-1.mp4", poster: "/reels/reel-1.jpg" },
];

export const REEL_LINKS: string[] = [
  /* 01/12: the client's reels, in the order they were sent (the strip shows up to 12). */
  "https://www.instagram.com/reel/Dd0-MO0n9_2/",
  "https://www.instagram.com/reel/Ddi8v79M9t5/",
  "https://www.instagram.com/reel/DbA2kIGtHof/",
  "https://www.instagram.com/reel/DX_nKk8kkZQ/",
  "https://www.instagram.com/reel/DgPeAjXhx3B/",
  "https://www.instagram.com/reel/DfhYqe6uVDu/",
  "https://www.instagram.com/reel/DZfMKFFNLOk/",
  "https://www.instagram.com/reel/DYWwTmpMMKs/",
  "https://www.instagram.com/reel/DVx42CSAkJN/",
  "https://www.instagram.com/reel/DP051mEAWKs/",
  "https://www.instagram.com/reel/DPBZ2-2Edb8/",
];
