import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import logo from "../assets/tswaanda-logo.png";
import { ArrowRight } from "./Icons.jsx";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const updateHeader = () => setScrolled(window.scrollY > 8);
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    return () => window.removeEventListener("scroll", updateHeader);
  }, []);

  return (
    <header className={`site-header${scrolled ? " is-scrolled" : ""}`} id="top">
      <div className="container site-header__inner">
        <Link className="brand" to="/#top" aria-label="Tswaanda — home">
          <img
            className="brand__logo"
            src={logo}
            width="1000"
            height="186"
            alt=""
          />
        </Link>

        <nav className="site-nav" aria-label="Primary">
          <Link to="/#fresh">Fresh produce</Link>
          <Link to="/#services">What we do</Link>
          <NavLink to="/products" end>
            Products
          </NavLink>
          <Link to="/#partners">Partners</Link>
        </nav>

        <Link className="btn btn--ghost btn--small" to="/#contact">
          Let’s talk
          <ArrowRight />
        </Link>
      </div>
    </header>
  );
}
