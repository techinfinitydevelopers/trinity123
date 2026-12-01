import "@/styles/real-stories.css";

/* "From our Instagram": Instagram's own profile embed (no token needed). It always shows the account's newest
   posts, updated by Instagram. It sits below the fold and loads lazily, so it costs the first screen nothing. */
export default function InstagramEmbed({ handle = "trinity.study.abroad" }: { handle?: string }) {
  const url = `https://www.instagram.com/${handle}/`;
  return (
    <section className="rs rs--embed" aria-labelledby="ig-title">
      <div className="rs__head">
        <p className="rs__kicker">Real stories</p>
        <h2 className="rs__title" id="ig-title">Latest from our Instagram</h2>
        <p className="rs__sub">Student moments, events and tips, fresh from @{handle}.</p>
      </div>
      <div className="rs__embed">
        <iframe
          src={`${url}embed/`}
          title={`Latest posts from @${handle} on Instagram`}
          loading="lazy"
          scrolling="no"
          sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
        />
      </div>
      <a className="rs__follow" href={url} target="_blank" rel="noopener noreferrer"><i className="fab fa-instagram" aria-hidden="true" />Follow @{handle}</a>
    </section>
  );
}
