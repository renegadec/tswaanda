import { Link } from "react-router-dom";
import usePageMeta from "../hooks/usePageMeta.js";
import {
  ArrowDown,
  ArrowRight,
  CarrotIcon,
  FruitIcon,
  GreensIcon,
  NaturdayFruitIcon,
} from "../components/Icons.jsx";

const produceCategories = [
  {
    name: "Fruit",
    description: "Fresh, seasonal fruit for shelves, menus, and markets.",
    Icon: FruitIcon,
  },
  {
    name: "Vegetables",
    description: "Everyday vegetables, handled with care from farm to shelf.",
    Icon: CarrotIcon,
  },
  {
    name: "Leafy greens & herbs",
    description: "Crisp greens and fresh herbs, ready for the route to market.",
    Icon: GreensIcon,
  },
];

const naturdayFacts = [
  ["420ml", "Bottle size"],
  ["12", "Bottles per case"],
  ["ZW", "Made in Zimbabwe"],
  ["Trade", "Wholesale enquiries welcome"],
];

export default function ProductsPage() {
  usePageMeta({
    title: "Products we distribute | Tswaanda",
    description:
      "Explore the fresh farm produce and fast moving consumer goods distributed by Tswaanda in Harare, Zimbabwe.",
    ogTitle: "Products we distribute | Tswaanda",
    ogDescription:
      "Fresh farm produce and fast moving consumer goods, moved by Tswaanda from source to shelf with logistics and merchandising support.",
  });

  return (
    <main id="main">
      <section className="page-intro" aria-labelledby="products-title">
        <div className="container page-intro__grid">
          <div className="page-intro__copy">
            <p className="page-intro__kicker" data-reveal="">
              <span className="pulse" aria-hidden="true" />
              Products we distribute
            </p>
            <h1 className="page-intro__title" id="products-title" data-reveal="">
              Products we
              <br />
              <em>distribute.</em>
            </h1>
          </div>

          <div className="page-intro__aside">
            <p className="page-intro__lede" data-reveal="">
              From fresh farm produce to fast moving consumer goods, we connect quality
              products with the shelves, kitchens, and venues that need them. Our
              merchandisers help those products stay visible once they are there.
            </p>
            <nav className="page-index" aria-label="On this page" data-reveal="">
              <Link to="/products#produce">
                <span className="page-index__num" aria-hidden="true">
                  01
                </span>
                <span>Fresh farm produce</span>
                <ArrowDown />
              </Link>
              <Link to="/products#naturday">
                <span className="page-index__num" aria-hidden="true">
                  02
                </span>
                <span>Naturday juice</span>
                <ArrowDown />
              </Link>
            </nav>
          </div>
        </div>
      </section>

      <section className="produce section" id="produce" aria-labelledby="produce-title">
        <div className="container">
          <div className="produce__head">
            <div>
              <p className="section-label section-label--dark" data-reveal="">
                <span>01</span> Fresh farm produce
              </p>
              <h2 id="produce-title" data-reveal="">
                Fresh from
                <br />
                <em>the farm.</em>
              </h2>
            </div>
            <p className="produce__intro" data-reveal="">
              Fresh farm produce is one part of what Tswaanda distributes. We bring
              seasonal fruit, vegetables, leafy greens and herbs from growers to the
              shops, kitchens, and communities that need them.
            </p>
          </div>

          <div className="produce__grid">
            {produceCategories.map(({ name, description, Icon }, index) => (
              <article className="produce-card" data-reveal="" key={name}>
                <div className="produce-card__top">
                  <span className="produce-icon" aria-hidden="true">
                    <Icon />
                  </span>
                  <span className="produce-card__num">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3>{name}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>

          <p className="produce__note" data-reveal="">
            Availability follows the season.{" "}
            <a href="mailto:cn@tswaanda.com?subject=Fresh%20produce%20enquiry">
              Ask what’s fresh <span aria-hidden="true">↗</span>
            </a>
          </p>
        </div>
      </section>

      <section className="naturday section" id="naturday" aria-labelledby="naturday-title">
        <div className="container">
          <div className="naturday__grid">
            <div className="naturday__copy">
              <p className="section-label section-label--light" data-reveal="">
                <span>02</span> First on our route
              </p>
              <h2 id="naturday-title" data-reveal="">
                Meet
                <br />
                <em>Naturday.</em>
              </h2>
              <p className="naturday__lede" data-reveal="">
                A Zimbabwe-made juice, and the first product on the Tswaanda route.
              </p>
              <p className="naturday__body" data-reveal="">
                Naturday comes in 420ml bottles, packed 12 to a case. Ask us about trade
                pricing, supply, and getting it onto your shelves.
              </p>
              <a
                className="btn btn--primary"
                href="mailto:cn@tswaanda.com?subject=Naturday%20wholesale%20enquiry"
                data-reveal=""
              >
                Request trade pricing
                <ArrowRight />
              </a>
            </div>

            <div className="naturday__visual" aria-hidden="true" data-reveal="">
              <div className="naturday-card">
                <div className="naturday-card__top">
                  <span>Tswaanda</span>
                  <span>Product 01</span>
                </div>
                <p className="naturday-card__name">Naturday</p>
                <div className="naturday-card__row">
                  <span className="naturday-card__type">Juice</span>
                  <span className="naturday-card__size">420 ml</span>
                </div>
                <p className="naturday-card__origin">Made in Zimbabwe</p>
                <NaturdayFruitIcon className="naturday-card__fruit" />
              </div>
              <span className="naturday-tag">
                12 × 420ml <small>per case</small>
              </span>
            </div>
          </div>

          <dl className="naturday__facts" data-reveal="">
            {naturdayFacts.map(([value, label], index) => (
              <div key={value}>
                <dt className={index === 3 ? "naturday__fact-trade" : undefined}>
                  {value}
                </dt>
                <dd>{label}</dd>
              </div>
            ))}
          </dl>

          <p className="produce__note" data-reveal="">
            Need product visibility? Our merchandisers help your products sell in
            wholesalers and supermarkets.{" "}
            <Link to="/#services">Explore our services</Link>.
          </p>
        </div>
      </section>
    </main>
  );
}
