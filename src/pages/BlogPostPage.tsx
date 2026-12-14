/** /blog/:slug — a single post, with a reading-progress line across the top and previous/next at the end. */
import { Link, useParams } from "react-router-dom";
import { motion, useScroll } from "framer-motion";
import { formatDate, getPost, posts } from "../lib/blog";
import Markdown from "../components/site/Markdown";
import { Arrow, EASE_OUT } from "../components/site/ui";
import NotFoundPage from "./NotFoundPage";
import { usePageTitle } from "../lib/usePageTitle";

/** A red line across the top of the screen that fills as you read. */
function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  return <motion.div className="fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-red" style={{ scaleX: scrollYProgress }} aria-hidden="true" />;
}

export default function BlogPostPage() {
  const { slug } = useParams();
  const post = getPost(slug);
  usePageTitle(post?.title ?? "Not found");

  if (!post) return <NotFoundPage />;

  const index = posts.indexOf(post);
  const newer = posts[index - 1];
  const older = posts[index + 1];

  return (
    <article className="mx-auto max-w-7xl px-5 py-12 sm:px-10 sm:py-16">
      <ReadingProgress />
      <div className="mx-auto max-w-3xl">
        <Link to="/blog" className="btn btn-ghost text-[14px]">
          <Arrow dir="left" /> All notes
        </Link>
      </div>

      {post.draft && (
        <p className="serif mx-auto mt-6 max-w-3xl text-[15px] italic text-amber">
          Draft: only visible while developing. It won't be published.
        </p>
      )}

      <header className="mx-auto mt-10 max-w-3xl">
        <motion.h1
          className="display text-[clamp(2.3rem,6vw,4rem)] leading-[1]"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE_OUT }}
        >
          {post.title}
        </motion.h1>
        <p className="serif mt-6 text-[1.4rem] italic leading-[1.4] text-ink-2">{post.summary}</p>
        <p className="mt-6 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[12.5px] text-ink-3">
          <span>{formatDate(post.date)}</span>
          <span>{post.readingMinutes} min read</span>
          <span>{post.tags.map((t) => `#${t}`).join(" ")}</span>
        </p>
      </header>

      <div className="mx-auto mt-12 max-w-[42rem]">
        <Markdown>{post.body}</Markdown>
      </div>

      <nav className="mx-auto mt-20 grid max-w-3xl gap-x-10 border-t border-rule sm:grid-cols-2" aria-label="More posts">
        {older ? (
          <Link to={`/blog/${older.slug}`} className="group py-6">
            <span className="font-mono text-[12px] text-ink-3">
              <Arrow dir="left" /> Older
            </span>
            <span className="display mt-2 block text-[1.2rem] leading-tight transition-colors group-hover:text-red">{older.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {newer && (
          <Link to={`/blog/${newer.slug}`} className="group py-6 sm:text-right">
            <span className="font-mono text-[12px] text-ink-3">
              Newer <Arrow />
            </span>
            <span className="display mt-2 block text-[1.2rem] leading-tight transition-colors group-hover:text-red">{newer.title}</span>
          </Link>
        )}
      </nav>
    </article>
  );
}
