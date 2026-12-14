/**
 * Renders blog Markdown safely.
 *
 * react-markdown builds React elements directly (no innerHTML) and ignores
 * raw HTML, so a post can never inject a script. On top of that, links are
 * routed: site paths go through the router, feeds/images get the base path,
 * external links open in a new tab with no referrer, and anything that isn't
 * https/mailto is dropped (see safeHref).
 */
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { Link } from "react-router-dom";
import { EXTERNAL_REL, safeHref } from "../../lib/safety";

const base = import.meta.env.BASE_URL;

const components: Components = {
  a({ href, children }) {
    if (href?.startsWith("/") && !href.startsWith("//")) {
      // Static files (the RSS feed) need the base path and a full page load.
      if (/\.(xml|pdf|jpg|png)$/.test(href)) return <a href={`${base}${href.slice(1)}`}>{children}</a>;
      return <Link to={href}>{children}</Link>;
    }
    const safe = safeHref(href);
    if (!safe) return <span>{children}</span>;
    return (
      <a href={safe} target={safe.startsWith("mailto:") ? undefined : "_blank"} rel={EXTERNAL_REL}>
        {children}
      </a>
    );
  },
  img({ src, alt }) {
    if (typeof src !== "string" || /^[a-z]+:/i.test(src)) return null; // local images only
    return <img src={`${base}${src.replace(/^\//, "")}`} alt={alt ?? ""} loading="lazy" decoding="async" />;
  },
};

export default function Markdown({ children }: { children: string }) {
  return (
    <div className="prose-post">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components} skipHtml>
        {children}
      </ReactMarkdown>
    </div>
  );
}
