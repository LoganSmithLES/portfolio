/** /blog — every post, newest first, with tag filtering and the RSS link. */
import { useState } from "react";
import { allTags, posts } from "../lib/blog";
import { RssIcon } from "../components/site/icons";
import { PostRow } from "../components/site/LatestNotes";
import { PageTitle, Reveal } from "../components/site/ui";
import { usePageTitle } from "../lib/usePageTitle";

export default function BlogIndexPage() {
  usePageTitle("Notes");
  const [tag, setTag] = useState<string | null>(null);
  const shown = tag ? posts.filter((p) => p.tags.includes(tag)) : posts;

  return (
    <div className="mx-auto max-w-7xl px-5 py-14 sm:px-10 sm:py-20">
      <PageTitle
        title="Notes"
        kicker="Projects, research, game dev and thinking out loud. A feed I own instead of a social media account. Follow it with any feed reader, no sign-up needed."
      />
      <a href={`${import.meta.env.BASE_URL}rss.xml`} className="btn">
        <RssIcon className="h-3.5 w-3.5" /> RSS feed
      </a>

      <div className="mt-14 flex flex-wrap items-center gap-x-5 gap-y-2" role="group" aria-label="Filter by tag">
        {[null, ...allTags].map((t) => (
          <button key={t ?? "all"} type="button" onClick={() => setTag(t)} aria-pressed={tag === t} className="tag">
            {t ? `#${t}` : "all"}
          </button>
        ))}
      </div>

      <ol className="mt-5 border-b border-rule">
        {shown.map((post) => (
          <li key={post.slug}>
            <Reveal>
              <PostRow post={post} />
            </Reveal>
          </li>
        ))}
      </ol>
      {shown.length === 0 && <p className="mt-4 text-[14px] text-ink-3">Nothing tagged “{tag}” yet.</p>}
    </div>
  );
}
