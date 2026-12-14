/**
 * /shop — merch. Items come from content/shop.ts; every "Buy" links out to
 * the store, which does the checkout. Reachable even while the shop is
 * closed (it just says there's nothing yet), but only linked from the
 * header and home page once `shop.open` is true.
 */
import { Link } from "react-router-dom";
import { shop } from "../content/shop";
import { EXTERNAL_REL, safeHref } from "../lib/safety";
import { usePageTitle } from "../lib/usePageTitle";
import { Arrow, PageTitle } from "../components/site/ui";
import ShopGrid from "../components/site/ShopGrid";

export default function ShopPage() {
  usePageTitle("Shop");
  const store = safeHref(shop.storeUrl);
  const refunds = safeHref(shop.refundPolicyUrl);

  return (
    <div className="mx-auto max-w-7xl px-5 py-14 sm:px-10 sm:py-20">
      <PageTitle title="Shop" kicker={shop.intro} />
      <ShopGrid />
      {store && (
        <a href={store} target="_blank" rel={EXTERNAL_REL} className="btn mt-16">
          Everything on {shop.storeName || "the store"} <Arrow dir="up-right" />
        </a>
      )}
      <p className="mt-12 max-w-xl text-[13.5px] leading-relaxed text-ink-3">
        Buying something takes you to {shop.storeName || "the store"}'s own website. Your order, payment and address go to
        them, never through this site. Prices here are the item price; delivery and any tax are shown by the store before you
        pay. Returns and refunds follow{" "}
        {refunds ? (
          <a href={refunds} target="_blank" rel={EXTERNAL_REL} className="link text-ink-2">
            the store's refund policy
          </a>
        ) : (
          "the store's refund policy"
        )}
        , and your consumer rights aren't affected (see the{" "}
        <Link to="/terms#refunds" className="link text-ink-2">
          terms
        </Link>
        ).
      </p>
    </div>
  );
}
