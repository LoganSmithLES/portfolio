/**
 * /terms — terms of use, in plain English. Short on purpose: this is a
 * personal portfolio that collects nothing and sells nothing itself, so most
 * of what a shop's terms cover doesn't apply. The buying and refunds section
 * (/terms#refunds) is there for when the shop or donations open; both happen
 * on other services, under their terms.
 *
 * Keep it true. If the site ever starts selling directly, taking sign-ups or
 * sending email, this page (and /privacy) has to grow first.
 */
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { shop } from "../content/shop";
import { donation } from "../content/profile";
import { EXTERNAL_REL, safeHref } from "../lib/safety";
import { usePageTitle } from "../lib/usePageTitle";
import { PageTitle } from "../components/site/ui";
import { EmailLink } from "../components/site/CopyEmail";

/** Change this whenever the terms below change. */
const TERMS_UPDATED = "2026-11-23";

function RefundLink() {
  const href = safeHref(shop.refundPolicyUrl);
  return href ? (
    <a href={href} target="_blank" rel={EXTERNAL_REL} className="link text-ink">
      {shop.storeName ? `${shop.storeName}'s refund policy` : "the store's refund policy"}
    </a>
  ) : (
    <>the store's refund policy, linked on the shop page</>
  );
}

const TERMS: { id: string; title: string; body: ReactNode }[] = [
  {
    id: "who",
    title: "Who runs this site",
    body: (
      <p>
        Me, Logan Smith, as a personal portfolio. It isn't a company or a business. You can reach me by email: <EmailLink />.
      </p>
    ),
  },
  {
    id: "content",
    title: "Using what's here",
    body: (
      <>
        <p>
          The words, drawings, diagrams and games on this site are mine unless the{" "}
          <Link to="/privacy#credits" className="link text-ink">
            credits
          </Link>{" "}
          say otherwise. Link to any page you like, and quote short bits with credit. Please ask before reusing anything
          bigger.
        </p>
        <p>
          Everything made by someone else (NASA imagery, map data, typefaces, open-source code) is used under its own licence,
          listed in the credits. Code in my GitHub repositories is covered by the licence in each repository; where there
          isn't one, ask me first.
        </p>
      </>
    ),
  },
  {
    id: "accuracy",
    title: "Accuracy",
    body: (
      <>
        <p>
          I try to keep everything accurate and up to date. If you spot something wrong, tell me and I'll fix it.
        </p>
        <p>
          The research summaries are my own one-line readings of other people's papers; the papers themselves are the real
          thing. The live space trackers are worked out from published orbital data and are close, not exact: they're for
          curiosity, not for navigation, research or anything where being wrong matters.
        </p>
      </>
    ),
  },
  {
    id: "games",
    title: "Games and toys",
    body: (
      <p>
        The moon mission, Miner's Treasure Hunt and the robot arm are free, provided as they are, for fun. I try to keep them
        working, but I can't promise they'll run on every device or browser.
      </p>
    ),
  },
  {
    id: "links",
    title: "Other websites",
    body: (
      <p>
        Links to GitHub, LinkedIn, ORCID, journals, a shop or a donation page take you to sites I don't run. They have their own
        terms and privacy policies, and I'm not responsible for what's on them.
      </p>
    ),
  },
  {
    id: "refunds",
    title: "Buying, donating and refunds",
    body: (
      <>
        <p>
          {shop.open ? "Merch" : "When the shop opens, merch"} is sold through{" "}
          {shop.storeName ? <strong className="font-semibold text-ink">{shop.storeName}</strong> : "an online store"}, not
          through this site. The price on the shop page is the item's price; delivery and any tax are shown by the store before
          you pay, and nothing is added after. Orders, payment, delivery, returns and refunds are handled by the store under its
          own terms and <RefundLink />. Your legal rights as a consumer, including the right to cancel most online orders within
          14 days, aren't affected.
        </p>
        <p>
          {donation.comingSoon ? "Once donations open, they" : "Donations"} {donation.comingSoon ? "will be" : "are"} voluntary
          gifts made through {donation.comingSoon ? "a payment provider" : donation.platformName}. Nothing is sold in return, and
          refunds are handled by that provider. This site never sees or stores payment details.
        </p>
      </>
    ),
  },
  {
    id: "liability",
    title: "Liability",
    body: (
      <p>
        As far as the law allows, I'm not liable for any loss that comes from using this site or relying on what's on it. Nothing
        in these terms limits anything the law doesn't allow to be limited.
      </p>
    ),
  },
  {
    id: "law",
    title: "Law",
    body: <p>These terms are governed by the law of England and Wales.</p>,
  },
];

const formatDate = (iso: string) => new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

export default function TermsPage() {
  usePageTitle("Terms of use");

  return (
    <div className="mx-auto max-w-7xl px-5 py-14 sm:px-10 sm:py-20">
      <PageTitle title="Terms of use" kicker="Short, because there isn't much to agree to. Using the site doesn't sign you up for anything." />
      <p className="-mt-6 max-w-2xl text-[14px] leading-relaxed text-ink-3 sm:-mt-10">
        Last updated {formatDate(TERMS_UPDATED)}. How the site treats your data is on the{" "}
        <Link to="/privacy" className="link text-ink-2">
          privacy page
        </Link>
        .
      </p>
      <dl className="mt-10 border-b border-rule">
        {TERMS.map(({ id, title, body }) => (
          <div key={id} id={id} className="grid scroll-mt-24 gap-x-10 gap-y-2 border-t border-rule py-6 md:grid-cols-[13rem_1fr]">
            <dt className="display text-[1.1rem] leading-snug">{title}</dt>
            <dd className="max-w-3xl space-y-3 text-[15px] leading-relaxed text-ink-2">{body}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
