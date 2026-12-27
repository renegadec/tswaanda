import { Link } from "react-router-dom";
import logoLight from "../assets/tswaanda-logo-light.png";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="hp-footer">
      <div className="hp-container">
        <div className="hp-footer__top">
          <Link className="hp-brand hp-brand--footer" to="/#top" aria-label="Tswaanda home">
            <img src={logoLight} width="1000" height="186" alt="" />
          </Link>
          <p className="hp-footer__tagline">
            Product distribution <span aria-hidden="true">·</span> Logistics{" "}
            <span aria-hidden="true">·</span> Trade support{" "}
            <span aria-hidden="true">·</span> Merchandising
          </p>
        </div>

        <div className="hp-footer__bottom">
          <p>
            © {year} Tswaanda. Harare, Zimbabwe.
          </p>
          <p>Everything on the shelf got there somehow.</p>
        </div>
      </div>
    </footer>
  );
}
