import { Fragment } from "react";
import { Link } from "react-router-dom";
import HeroArt from "../components/HeroArt.jsx";
import usePageMeta from "../hooks/usePageMeta.js";
import {
  ArrowRight,
  ArrowUpRight,
  CarrotIcon,
  FruitIcon,
  GreensIcon,
  ServiceDistributionIcon,
  ServiceLogisticsIcon,
  ServiceSupportIcon,
  Star,
} from "../components/Icons.jsx";

const marqueeItems = [
  "Fresh farm produce",
  "Product distribution",
  "Logistics",
  "Delivery",
  "Trade support",
  "Farm to shelf",
];

const produceCategories = [
  { name: "Fruit", note: "Seasonal picks", Icon: FruitIcon },
  { name: "Vegetables", note: "Farm fresh", Icon: CarrotIcon },
  { name: "Leafy greens & herbs", note: "Crisp & leafy", Icon: GreensIcon },
];

const services = [
  {
    title: "Product distribution",
    tag: "From farm gate to shelf.",
    copy: "We move fresh farm produce and quality products from growers and suppliers to the venues, stores, and stockists that need them.",
    Icon: ServiceDistributionIcon,
  },
  {
    title: "Logistics",
    tag: "The miles in between.",
    copy: "Orders, stock movement, and delivery planned as one. We keep the handoffs simple and the turnaround tight.",
    Icon: ServiceLogisticsIcon,
  },
  {
    title: "Trade support",
    tag: "More than a drop-off.",
    copy: "Straight answers, responsive communication, and support that doesn’t stop when the delivery is signed for.",
    Icon: ServiceSupportIcon,
  },
];

const partners = ["Gain", "Metropeach"];

function MarqueeGroup() {
  return (
    <div className="marquee__group">
      {marqueeItems.map((item) => (
        <Fragment key={item}>
          <span>{item}</span>
          <Star />
        </Fragment>
      ))}
    </div>
  );
}

export default function HomePage() {
  usePageMeta({
    title: "Tswaanda — Fresh Farm Produce, Distribution & Logistics",
    description:
      "Tswaanda distributes fresh farm produce and quality products across Zimbabwe, with reliable distribution and logistics from farm gate and supplier to shelf.",
    ogTitle: "Tswaanda — Fresh Farm Produce, Distribution & Logistics",
    ogDescription: "Fresh farm produce and quality products, moved from source to shelf.",
  });

  return (
    <main id="main">
      <section className="hero container" aria-labelledby="hero-title">
        <div className="hero__copy">
          <p className="hero__eyebrow" data-reveal="">
            <span className="pulse" aria-hidden="true" />
            <span className="hero__eyebrow-copy">
              <span>Harare, Zimbabwe</span>
              <span className="sep" aria-hidden="true">
                ·
              </span>
              <span>Product distribution &amp; logistics</span>
            </span>
          </p>

          <h1 className="hero__title" id="hero-title" data-reveal="">
            Great products
            <br />
            need a
            <br />
            <em>better route.</em>
          </h1>

          <p className="hero__lede" data-reveal="">
            Tswaanda gets fresh farm produce and quality products from the farm gate and
            supplier to the shelves, kitchens, and venues that need them — and keeps every
            order moving.
          </p>

          <div className="hero__actions" data-reveal="">
            <Link className="btn btn--primary" to="/#contact">
              Partner with us
              <ArrowRight />
            </Link>
            <Link className="text-link text-link--right" to="/products">
              Explore our products
              <ArrowRight />
            </Link>
          </div>

          <div className="hero__foot" data-reveal="">
            <span className="hero__foot-rule" aria-hidden="true" />
            <p>
              Fresh produce <span aria-hidden="true">·</span> Distribution{" "}
              <span aria-hidden="true">·</span> Logistics
            </p>
          </div>
        </div>

        <div className="hero__visual" data-reveal="">
          <HeroArt />
        </div>
      </section>

      <div className="marquee" aria-hidden="true">
        <div className="marquee__track">
          <MarqueeGroup />
          <MarqueeGroup />
        </div>
      </div>

      <section className="fresh section" id="fresh" aria-labelledby="fresh-title">
        <div className="container fresh__grid">
          <div className="fresh__copy">
            <p className="section-label section-label--dark" data-reveal="">
              <span>01</span> Fresh farm produce
            </p>
            <h2 id="fresh-title" data-reveal="">
              Fresh from the farm.
              <br />
              <em>Ready for the shelf.</em>
            </h2>
            <p className="fresh__lede" data-reveal="">
              Fresh farm produce is a core part of what Tswaanda distributes.
            </p>
            <p className="fresh__body" data-reveal="">
              We connect growers with the shops, kitchens, and communities that need good
              food — and take care of the route in between.
            </p>
            <Link className="text-link text-link--right" to="/products" data-reveal="">
              See what we distribute
              <ArrowRight />
            </Link>
          </div>

          <div className="fresh__panel" data-reveal="">
            <p className="fresh__panel-label">Fresh on the route</p>
            <ul className="fresh__list">
              {produceCategories.map(({ name, note, Icon }) => (
                <li className="fresh__item" key={name}>
                  <span className="produce-icon" aria-hidden="true">
                    <Icon />
                  </span>
                  <span className="fresh__item-name">{name}</span>
                  <span className="fresh__item-note">{note}</span>
                </li>
              ))}
            </ul>
            <p className="fresh__panel-note">
              Availability follows the season.{" "}
              <a href="mailto:cn@tswaanda.com?subject=Fresh%20produce%20enquiry">
                Ask what’s fresh <span aria-hidden="true">↗</span>
              </a>
            </p>
          </div>
        </div>
      </section>

      <section className="services section" id="services" aria-labelledby="services-title">
        <div className="container">
          <div className="services__head">
            <div>
              <p className="section-label section-label--light" data-reveal="">
                <span>02</span> What we do
              </p>
              <h2 id="services-title" data-reveal="">
                One partner.
                <br />
                <em>Every mile.</em>
              </h2>
            </div>
            <p className="services__intro" data-reveal="">
              Tswaanda takes care of the movement between source and shelf — from fresh
              farm produce to quality products — so orders arrive, shelves stay stocked,
              and reordering gets easier.
            </p>
          </div>

          <div className="services__grid">
            {services.map(({ title, tag, copy, Icon }, index) => (
              <article className="service" data-reveal="" key={title}>
                <div className="service__top">
                  <span className="service__icon" aria-hidden="true">
                    <Icon />
                  </span>
                  <span className="service__num">{String(index + 1).padStart(2, "0")}</span>
                </div>
                <h3>{title}</h3>
                <p className="service__tag">{tag}</p>
                <p className="service__copy">{copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="partners section" id="partners" aria-labelledby="partners-title">
        <div className="container">
          <div className="partners__head">
            <div>
              <p className="section-label" data-reveal="">
                <span>03</span> Partners we work with
              </p>
              <h2 id="partners-title" data-reveal="">
                Stronger on the
                <br />
                <em>same route.</em>
              </h2>
            </div>
            <div className="partners__aside">
              <p data-reveal="">
                We work with established retail and wholesale partners to get quality
                products and fresh farm produce onto more shelves.
              </p>
              <Link className="text-link text-link--right" to="/#contact" data-reveal="">
                Become a partner
                <ArrowRight />
              </Link>
            </div>
          </div>

          <ul className="partners__grid" aria-label="Our partners">
            {partners.map((partner) => (
              <li className="partner" data-reveal="" key={partner}>
                <span className="partner__label">Partner</span>
                <h3 className="partner__name">{partner}</h3>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="contact section" id="contact" aria-labelledby="contact-title">
        <div className="container contact__grid">
          <div className="contact__copy">
            <p className="section-label" data-reveal="">
              <span>04</span> Let’s talk
            </p>
            <h2 id="contact-title" data-reveal="">
              Let’s get it
              <br />
              <em>moving.</em>
            </h2>
            <p data-reveal="">
              Sourcing or supplying fresh farm produce, or looking for a distribution and
              logistics partner for your own product? Tell us what needs to move — and
              where it needs to get to.
            </p>
          </div>

          <div className="contact-card" data-reveal="">
            <p className="contact-card__label">Start a conversation</p>

            <a
              className="contact-route"
              href="mailto:cn@tswaanda.com?subject=Fresh%20produce%20enquiry"
            >
              <span className="contact-route__num" aria-hidden="true">
                01
              </span>
              <span className="contact-route__text">
                <span className="contact-route__title">Fresh produce</span>
                <span className="contact-route__sub">
                  Sourcing or supplying fruit, vegetables, greens and herbs
                </span>
              </span>
              <ArrowUpRight />
            </a>

            <a
              className="contact-route"
              href="mailto:cn@tswaanda.com?subject=Distribution%20partnership%20enquiry"
            >
              <span className="contact-route__num" aria-hidden="true">
                02
              </span>
              <span className="contact-route__text">
                <span className="contact-route__title">Distribution partnership</span>
                <span className="contact-route__sub">
                  For brands and suppliers who need a route to market
                </span>
              </span>
              <ArrowUpRight />
            </a>

            <p className="contact-card__foot">
              Or email <a href="mailto:cn@tswaanda.com">cn@tswaanda.com</a> directly.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
