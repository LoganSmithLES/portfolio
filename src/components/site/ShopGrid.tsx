/**
 * Merch, laid out as photos with a name and price underneath: no cards or
 * boxes, the picture does the work. Hovering an item lifts and slightly
 * zooms its photo. "Buy" links out to the store (see content/shop.ts); this
 * site never handles payment. Used on /shop and, once the shop is open, on
 * the home page.
 */
import { shop, type ShopItem } from "../../content/shop";
import { EXTERNAL_REL, safeHref } from "../../lib/safety";
import { Arrow, Reveal } from "./ui";

function ItemPhoto({ item }: { item: ShopItem }) {
  if (item.image) {
    return (
      <img
        src={`${import.meta.env.BASE_URL}${item.image}`}
        alt={item.imageAlt ?? item.name}
        loading="lazy"
        decoding="async"
        className="aspect-square w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
      />
    );
  }
  // No photo yet: the name, big, on a hatched square.
  return (
    <div className="hatch flex aspect-square w-full items-end p-5">
      <span className="display text-[1.6rem] leading-none text-ink-2">{item.name}</span>
    </div>
  );
}

function Item({ item }: { item: ShopItem }) {
  const status = item.status ?? "available";
  const href = status === "available" ? safeHref(item.url) : null;
  const body = (
    <>
      <div className={`overflow-hidden transition-transform duration-500 group-hover:-translate-y-1.5 ${status === "sold-out" ? "opacity-45 grayscale" : ""}`}>
        <ItemPhoto item={item} />
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <h3 className="display text-[1.3rem] leading-tight transition-colors group-hover:text-red">{item.name}</h3>
        <span className="font-mono text-[14px] text-ink">{item.price}</span>
      </div>
      {item.description && <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{item.description}</p>}
      <p className="mt-3 text-[14px]">
        {status === "sold-out" && <span className="serif italic text-ink-3">Sold out</span>}
        {status === "coming-soon" && <span className="serif italic text-amber">Coming soon</span>}
        {href && (
          <span className="btn btn-red">
            Buy{shop.storeName ? ` on ${shop.storeName}` : ""} <Arrow dir="up-right" />
          </span>
        )}
      </p>
    </>
  );
  return href ? (
    <a href={href} target="_blank" rel={EXTERNAL_REL} className="group block">
      {body}
    </a>
  ) : (
    <div className="group">{body}</div>
  );
}

export default function ShopGrid({ limit }: { limit?: number }) {
  const items = limit ? shop.items.slice(0, limit) : shop.items;
  if (items.length === 0) {
    return <p className="serif text-[1.3rem] italic text-ink-3">Nothing for sale yet. Check back soon.</p>;
  }
  return (
    <ul className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item, i) => (
        <li key={item.id}>
          <Reveal delay={(i % 3) * 0.08}>
            <Item item={item} />
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
