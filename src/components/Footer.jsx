import { Link, useLocation } from "react-router-dom";
import logoLight from "../assets/tswaanda-logo-light.png";
import { ArrowUp } from "./Icons.jsx";

export default function Footer() {
  const { pathname } = useLocation();
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__top">
          <div className="site-footer__brand">
            <Link className="brand brand--footer" to="/#top" aria-label="Tswaanda — home">
              <img
                className="brand__logo"
                src={logoLight}
                width="1000"
                height="186"
                alt=""
              />
            </Link>
            <p>
              Fresh farm produce &amp; product distribution.
              <br />
              From source to shelf.
            </p>
          </div>

          <div className="site-footer__contact">
            <p className="site-footer__label">Say hello</p>
            <a href="mailto:cn@tswaanda.com">cn@tswaanda.com</a>
            <p className="site-footer__label">Based in</p>
            <p>Harare, Zimbabwe</p>
          </div>

          <Link className="site-footer__top-link" to={`${pathname}#top`}>
            Back to top
            <ArrowUp />
          </Link>
        </div>

        <div className="site-footer__wordmark" aria-hidden="true" />

        <div className="site-footer__bottom">
          <p>
            © <span id="year">{year}</span> Tswaanda. All rights reserved.
          </p>
          <p>Fresh produce · Distribution · Logistics · Harare, Zimbabwe.</p>
        </div>
      </div>
    </footer>
  );
}
