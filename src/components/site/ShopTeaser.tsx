/** The shop on the home page: the first three items and a way through to /shop. Renders nothing until `shop.open`. */
import { Link } from "react-router-dom";
import { shop } from "../../content/shop";
import ShopGrid from "./ShopGrid";
import { Arrow, Section, SectionHeading } from "./ui";

export default function ShopTeaser() {
  if (!shop.open) return null;
  return (
    <Section id="shop">
      <SectionHeading title="Shop" kicker={shop.intro} />
      <ShopGrid limit={3} />
      {shop.items.length > 3 && (
        <Link to="/shop" className="btn mt-14">
          Everything in the shop <Arrow />
        </Link>
      )}
    </Section>
  );
}
