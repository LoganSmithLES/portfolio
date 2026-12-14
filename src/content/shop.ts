/**
 * MERCH. Everything for sale is listed in this one file.
 *
 * This site never takes payment. Each item's "Buy" button links out to the
 * store that does (Fourthwall, Shopify, Etsy, Big Cartel, a Ko-fi shop,
 * whatever you pick). That keeps the site free of cookies, trackers and
 * checkout code, and the store handles payment, shipping, refunds and
 * buyers' addresses, so none of that ever touches this site.
 *
 * TO LIST SOMETHING
 *   1. Put a photo in public/images/shop/ (square looks best: about 1200 px,
 *      JPG or WebP, under 300 KB).
 *   2. Copy the example below into `items`, fill it in, and point `url` at
 *      that product's page on your store (https:// only).
 *   3. Set `open: true` (read the checklist above `shop` first). The Shop link
 *      then appears in the header and footer, and /shop lists everything.
 *
 *   {
 *     id: "moon-tee",
 *     name: "Moon Mission tee",
 *     price: "£22",
 *     image: "images/shop/moon-tee.jpg",
 *     imageAlt: "Black T-shirt with the pixel astronaut walking round a moon",
 *     description: "Heavyweight cotton. The astronaut from the game, printed on the front.",
 *     url: "https://your-store.example/products/moon-tee",
 *     status: "available",
 *   },
 *
 * `status` can be "available" (the default), "sold-out" (greyed, no buy
 * link) or "coming-soon" (shown as a teaser, no buy link). Items show in the
 * order they're listed here.
 */

export interface ShopItem {
  id: string;
  name: string;
  /** Shown exactly as written, currency included, e.g. "£22" or "from £18". */
  price: string;
  /** Path under /public, e.g. "images/shop/moon-tee.jpg". */
  image?: string;
  imageAlt?: string;
  description?: string;
  /** The product's page on your store (https only). */
  url?: string;
  status?: "available" | "sold-out" | "coming-soon";
}

/*
 * BEFORE YOU SET open: true (UK rules for selling online, in short; not legal advice):
 *   - Sell through a store platform, so the platform runs checkout, receipts,
 *     delivery, returns and the 14-day cancellation right. Fill in storeName,
 *     storeUrl and refundPolicyUrl below; /shop and /terms#refunds show them.
 *   - Sellers have to show who they are and a postal address. Don't use your
 *     home address: use the platform's own seller details, or a business
 *     address / PO box service. Never put an address in this repo.
 *   - Prices must be the real price. Delivery and tax are shown by the store
 *     at checkout; don't list a price here that the store then raises.
 *   - Only use photos and designs you made or have a licence for, and add a
 *     credit in content/credits.ts for anything you didn't make.
 *   - If sales become regular, check whether you need to register with HMRC
 *     as self-employed.
 */
export const shop = {
  /** Flip to true once there's something to sell (see the checklist above). */
  open: false,
  /** Your store's name and home page, e.g. "Fourthwall", "https://…". */
  storeName: "",
  storeUrl: "",
  /** The store's returns and refunds page (https). Required before opening. */
  refundPolicyUrl: "",
  intro: "Shirts, stickers and whatever else I make. Checkout happens on my store's own site, which handles payment and shipping.",
  items: [] as ShopItem[],
};
