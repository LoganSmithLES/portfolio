/**
 * The newest blog posts as a short list (used under Research on the home
 * page), and PostRow, the one-post row shared with the blog index and /games.
 */
import { Link } from "react-router-dom";
import { posts, type Post } from "../../lib/blog";
import { RssIcon } from "./icons";
import { Arrow, Reveal } from "./ui";

export default function LatestNotes({ limit = 3 }: { limit?: number }) {
  const latest = posts.slice(0, limit);
  if (latest.length === 0) return null;

  return (
    <div id="notes" className="scroll-mt-16">
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
        <h3 className="serif text-[1.5rem] italic text-ink-2">Latest notes</h3>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
          <Link to="/blog" className="btn">
            All notes <Arrow />
          </Link>
          <a href={`${import.meta.env.BASE_URL}rss.xml`} className="btn">
            <RssIcon className="h-3.5 w-3.5" /> RSS
          </a>
        </div>
      </div>
      <ol className="mt-4 border-b border-rule">
        {latest.map((post, i) => (
          <li key={post.slug}>
            <Reveal delay={i * 0.06}>
              <PostRow post={post} />
            </Reveal>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** One post: date, title (slides over on hover), summary, tags, reading time. Shared with the blog index and /games. */
export function PostRow({ post }: { post: Post }) {
  return (
    <Link to={`/blog/${post.slug}`} className="group grid gap-x-10 gap-y-2 border-t border-rule py-8 md:grid-cols-[9rem_1fr_auto]">
      <span className="font-mono text-[12px] text-ink-3 md:pt-2.5">
        {post.date}
        {post.draft && <span className="ml-2 text-amber">draft</span>}
      </span>
      <div>
        <h3 className="display text-[clamp(1.45rem,2.6vw,2.15rem)] leading-[1.05] transition-[transform,color] duration-300 group-hover:translate-x-3 group-hover:text-red">
          {post.title}
        </h3>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-2">{post.summary}</p>
        <p className="mt-3 flex flex-wrap gap-x-3 font-mono text-[11.5px] text-ink-3">
          {post.tags.map((t) => (
            <span key={t}>#{t}</span>
          ))}
        </p>
      </div>
      <span className="flex items-center gap-2 self-start font-mono text-[12px] text-ink-3 md:pt-2.5">
        {post.readingMinutes} min
        <span className="transition-transform duration-300 group-hover:translate-x-1.5">
          <Arrow />
        </span>
      </span>
    </Link>
  );
}
