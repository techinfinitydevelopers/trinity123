import { getPosts } from "@/lib/instagram";
import RealStoriesView from "./RealStoriesView";
import InstagramEmbed from "./InstagramEmbed";

/* Home page "Real Stories": the Instagram account's latest photo / carousel posts (no reels), in an endless strip.
   Without a connected account (or when it has no posts) the section is Instagram's own profile embed. */
export default async function RealStories() {
  const posts = await getPosts(12);
  if (!posts.length) return <InstagramEmbed />;
  return <RealStoriesView reels={posts} />;
}
