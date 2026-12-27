import { Link } from "react-router-dom";
import usePageMeta from "../hooks/usePageMeta.js";
import { ArrowRight, ArrowUpRight } from "../components/Icons.jsx";

const routeStops = ["Supplier", "Tswaanda", "Shelf", "Kitchen", "Venue"];

const rangeItems = [
  {
    name: "Fresh produce",
    note: "Fruit, vegetables, greens & herbs",
    to: "/products#produce",
  },
  {
    name: "Fast Moving Consumer Goods",
    note: "Naturday juice and more",
    to: "/products#naturday",
  },
];

const services = [
  {
    number: "01",
    title: "Product distribution",
    tag: "From source to shelf.",
    copy: "We move fresh farm produce and fast moving consumer goods from growers, brands and suppliers to the venues, stores, and stockists that need them.",
  },
  {
    number: "02",
    title: "Logistics",
    tag: "The miles in between.",
    copy: "Orders, stock movement, and delivery planned as one. We keep the handoffs simple and the turnaround tight.",
  },
  {
    number: "03",
    title: "Trade support",
    tag: "More than a drop-off.",
    copy: "Straight answers, responsive communication, and support that doesn’t stop when the delivery is signed for.",
  },
  {
    number: "04",
    title: "Product merchandising",
    tag: "People behind your product.",
    copy: "We provide merchandisers who help your products sell in wholesalers and supermarkets. They keep shelves stocked and improve product visibility where buyers choose.",
  },
];

const partners = ["Gain", "Metropeach"];

const contactRoutes = [
  {
    title: "Fresh produce",
    sub: "Sourcing or supplying fruit, vegetables, greens and herbs",
    href: "mailto:cn@tswaanda.com?subject=Fresh%20produce%20enquiry",
  },
  {
    title: "Distribution partnership",
    sub: "For brands and suppliers who need a route to market",
    href: "mailto:cn@tswaanda.com?subject=Distribution%20partnership%20enquiry",
  },
];

// Relative bar widths for the barcode on the route ticket.
const barcodeWidths = [3, 1, 2, 1, 4, 2, 1, 3, 1, 2, 4, 1, 2, 3, 1, 2, 1, 4, 2, 1, 3, 2, 1, 2, 4, 1];

function Kicker({ number, children, light = false }) {
  return (
    <p className={`hp-kicker${light ? " hp-kicker--light" : ""}`}>
      <span>{number}</span>
      <span aria-hidden="true" className="hp-kicker__slash">
        /
      </span>
      <span>{children}</span>
    </p>
  );
}

function RouteTicket() {
  return (
    <div className="hp-ticket-stage">
      <div
        className="hp-ticket"
        role="img"
        aria-label="Product route: from supplier, via Tswaanda, to a shop, wholesaler or venue. Handled."
      >
        <div className="hp-ticket__top">
          <span>Product route</span>
          <span>TSW / 001</span>
        </div>

        <div className="hp-ticket__rule" />

        <div className="hp-ticket__field">
          <span className="hp-ticket__label">From</span>
          <span className="hp-ticket__supplier">Supplier</span>
        </div>

        <div className="hp-ticket__field">
          <span className="hp-ticket__label">Via</span>
          <span className="hp-ticket__brand">TSWAANDA</span>
          <span className="hp-ticket__via-copy">We collect. We move. We follow through.</span>
        </div>

        <div className="hp-ticket__field">
          <span className="hp-ticket__label">To</span>
          <span className="hp-ticket__destination">Shop, wholesaler, venue</span>
        </div>

        <div className="hp-ticket__rule" />
        <span className="hp-ticket__handled">HANDLED.</span>

        <div className="hp-ticket__bottom">
          <div className="hp-barcode" aria-hidden="true">
            {barcodeWidths.map((width, index) => (
              <span key={index} style={{ flexGrow: width }} />
            ))}
          </div>
          <span className="hp-ticket__stamp">
            One route.
            <br />
            Every product.
          </span>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  usePageMeta({
    title: "Tswaanda | Product Distribution, Logistics & Merchandising",
    description:
      "Tswaanda moves fast moving consumer goods from suppliers and brands to shelves, wholesalers, kitchens and venues. Our logistics and merchandising services improve product visibility from source to shelf.",
    ogTitle: "Tswaanda | Product Distribution, Logistics & Merchandising",
    ogDescription: "Everything on the shelf got there somehow. Tswaanda makes that route simpler.",
  });

  return (
    <main id="main" className="hp-page">
      <section className="hp-hero" aria-labelledby="hero-title">
        <div className="hp-container hp-hero__grid">
          <h1 className="hp-hero__title" id="hero-title" data-reveal="">
            <span>Everything</span>
            <span>on the shelf</span>
            <span>got there</span>
            <span className="hp-hero__title-accent">somehow.</span>
          </h1>

          <p className="hp-hero__proposition" data-reveal="">
            Let’s make that route simpler.
          </p>

          <div className="hp-hero__visual" data-reveal="">
            <RouteTicket />
          </div>

          <p className="hp-hero__lede" data-reveal="">
            Tswaanda moves fast moving consumer goods from suppliers and brands to the
            shelves, wholesalers, kitchens and venues that need them. One partner for
            logistics and merchandising, built to improve product visibility and simplify
            the route.
          </p>

          <div className="hp-hero__actions" data-reveal="">
            <Link className="hp-button hp-button--primary" to="/#contact">
              Partner with us
              <ArrowRight />
            </Link>
            <Link className="hp-text-link" to="/products">
              Explore our products
              <ArrowUpRight />
            </Link>
          </div>

          <p className="hp-hero__fact" data-reveal="">
            <span className="hp-hero__fact-rule" aria-hidden="true" />
            One partner. Every mile.
          </p>
        </div>
      </section>

      <div className="hp-route-strip" aria-hidden="true">
        <div className="hp-container hp-route-strip__inner">
          {routeStops.map((stop, index) => (
            <span className="hp-route-strip__part" key={stop}>
              <span className="hp-route-strip__stop">{stop}</span>
              {index < routeStops.length - 1 && (
                <span className="hp-route-strip__arrow">→</span>
              )}
            </span>
          ))}
        </div>
      </div>

      <section className="hp-range" id="fresh" aria-labelledby="range-title">
        <div className="hp-container">
          <div className="hp-range__head">
            <div className="hp-range__title-group" data-reveal="">
              <Kicker number="01">What moves</Kicker>
              <h2 id="range-title" className="hp-range__title">
                A growing range.
                <br />
                <span>One route.</span>
              </h2>
            </div>

            <div className="hp-range__copy" data-reveal="">
              <p className="hp-range__lede">
                From fresh farm produce to fast moving consumer goods, Tswaanda moves more
                than you might think.
              </p>
              <p className="hp-range__body">
                We connect suppliers and brands with the shops, wholesalers, kitchens and
                venues that need them, and take care of the route in between.
              </p>
              <Link className="hp-text-link" to="/products">
                See what we distribute
                <ArrowUpRight />
              </Link>
            </div>
          </div>

          <ul className="hp-range__list" aria-label="What Tswaanda moves">
            {rangeItems.map((item, index) => (
              <li className="hp-range__item" key={item.name}>
                <Link
                  className="hp-range__row"
                  to={item.to}
                  aria-label={`${item.name}: ${item.note}`}
                  data-reveal=""
                >
                  <span className="hp-range__num" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="hp-range__name">{item.name}</span>
                  <span className="hp-range__note">{item.note}</span>
                  <span className="hp-range__arrow" aria-hidden="true">
                    <ArrowRight />
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="hp-range__foot" data-reveal="">
            <span>The range keeps growing.</span>
            <a
              className="hp-text-link hp-text-link--small"
              href="mailto:cn@tswaanda.com?subject=Product%20range%20enquiry"
            >
              Ask what’s new
              <ArrowUpRight />
            </a>
          </div>
        </div>
      </section>

      <section className="hp-services" id="services" aria-labelledby="services-title">
        <div className="hp-container">
          <div className="hp-services__head">
            <div data-reveal="">
              <Kicker number="02" light>
                What we do
              </Kicker>
              <h2 id="services-title" className="hp-services__title">
                One partner.
                <br />
                <span>Every mile.</span>
              </h2>
            </div>
            <p className="hp-services__intro" data-reveal="">
              Tswaanda takes care of the movement between source and shelf. Whether it’s
              fresh farm produce or fast moving consumer goods for shops and wholesalers,
              orders arrive, shelves stay stocked, and reordering gets easier. Our
              merchandisers improve product visibility and help your products sell in
              wholesalers and supermarkets.
            </p>
          </div>

          <ol className="hp-services__list">
            {services.map((service) => (
              <li className="hp-service" key={service.title} data-reveal="">
                <span className="hp-service__num" aria-hidden="true">
                  {service.number}
                </span>
                <div className="hp-service__title-group">
                  <h3>{service.title}</h3>
                  <p className="hp-service__tag">{service.tag}</p>
                </div>
                <p className="hp-service__copy">{service.copy}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="hp-ease" id="partners" aria-labelledby="ease-title">
        <div className="hp-container">
          <div className="hp-ease__head">
            <div className="hp-ease__title-group" data-reveal="">
              <Kicker number="03">Easier by design</Kicker>
              <h2 id="ease-title" className="hp-ease__title">
                Less chasing.
                <br />
                <span>More selling.</span>
              </h2>
            </div>

            <div className="hp-ease__aside" data-reveal="">
              <p>
                One partner for the whole route means fewer handoffs to chase and more
                time for what you do best. From logistics to merchandising, we work with
                established retail and wholesale partners to get products onto more
                shelves and keep them visible.
              </p>
              <Link className="hp-text-link" to="/#contact">
                Become a partner
                <ArrowUpRight />
              </Link>
            </div>
          </div>

          <ul className="hp-partners" aria-label="Our partners">
            {partners.map((partner) => (
              <li className="hp-partner" key={partner} data-reveal="">
                <span className="hp-partner__label">Partner</span>
                <h3 className="hp-partner__name">{partner}</h3>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="hp-contact" id="contact" aria-labelledby="contact-title">
        <div className="hp-container">
          <div className="hp-contact__head">
            <div className="hp-contact__title-group" data-reveal="">
              <Kicker number="04" light>
                Let’s talk
              </Kicker>
              <h2 id="contact-title" className="hp-contact__title">
                Let’s get it
                <br />
                <span>moving.</span>
              </h2>
            </div>

            <p className="hp-contact__copy" data-reveal="">
              Supplying or sourcing products for shops, wholesalers and venues? Looking for
              a distribution partner for your brand, or merchandising that improves product
              visibility in stores? Tell us what needs to move and where it needs to get
              to.
            </p>
          </div>

          <div className="hp-contact__routes" data-reveal="">
            {contactRoutes.map((route) => (
              <a className="hp-contact__route" href={route.href} key={route.title}>
                <span className="hp-contact__route-text">
                  <span className="hp-contact__route-title">{route.title}</span>
                  <span className="hp-contact__route-sub">{route.sub}</span>
                </span>
                <ArrowUpRight />
              </a>
            ))}
          </div>

          <div className="hp-contact__email-line" data-reveal="">
            <span>Start a conversation</span>
            <a href="mailto:cn@tswaanda.com">
              cn@tswaanda.com
              <ArrowUpRight />
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
