import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import logo from "../assets/tswaanda-logo.png";
import { ArrowUpRight } from "./Icons.jsx";

const primaryLinks = [
  { to: "/#fresh", label: "What moves" },
  { to: "/#services", label: "What we do" },
  { to: "/#partners", label: "Partners" },
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const updateHeader = () => setScrolled(window.scrollY > 8);
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    return () => window.removeEventListener("scroll", updateHeader);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const onKeyDown = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className={`hp-header${scrolled ? " is-scrolled" : ""}`} id="top">
      <div className="hp-container hp-header__inner">
        <Link className="hp-brand" to="/#top" aria-label="Tswaanda — home">
          <img src={logo} width="1000" height="186" alt="" />
        </Link>

        <nav
          className={`hp-nav${menuOpen ? " is-open" : ""}`}
          id="primary-navigation"
          aria-label="Primary"
        >
          {primaryLinks.map((link) => (
            <Link key={link.to} to={link.to} onClick={() => setMenuOpen(false)}>
              {link.label}
            </Link>
          ))}
          <NavLink to="/products" end onClick={() => setMenuOpen(false)}>
            Products
          </NavLink>
          <Link className="hp-nav__talk" to="/#contact" onClick={() => setMenuOpen(false)}>
            Let’s talk
            <ArrowUpRight />
          </Link>
        </nav>

        <div className="hp-header__actions">
          <Link className="hp-header__cta" to="/#contact">
            Let’s talk
            <ArrowUpRight />
          </Link>

          <button
            className="hp-menu-button"
            type="button"
            aria-controls="primary-navigation"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span>{menuOpen ? "Close" : "Menu"}</span>
            <span className={`hp-menu-icon${menuOpen ? " is-open" : ""}`} aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
