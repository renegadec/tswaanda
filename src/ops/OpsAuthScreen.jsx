import { useState } from "react";
import logoLight from "../assets/tswaanda-logo-light.png";
import { useOps } from "./store.jsx";
import { Button, Field, Icon } from "./ui.jsx";

const POINTS = [
  ["users", "Built for the Naturday team — everyone sees the same records."],
  ["chart", "Sales, deliveries, stock, targets and commission stay in sync."],
  ["box", "Works on phones, tablets and computers with one sign-in."],
];

export default function OpsAuthScreen() {
  const { signIn, authBusy, authError } = useOps();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function submit(event) {
    event.preventDefault();
    await signIn(email, password);
  }

  return (
    <div className="ops-auth">
      <section className="ops-auth__story">
        <img className="ops-auth__logo" src={logoLight} alt="Tswaanda" width="1000" height="186" />

        <div className="ops-auth__intro">
          <p className="ops-eyebrow">Naturday operations</p>
          <h1 className="ops-auth__title">One shared place for the numbers.</h1>
          <p className="ops-auth__copy">
            Record sales, deliveries and days worked from any device — and see the same picture as
            the rest of the team.
          </p>
        </div>

        <ul className="ops-auth__points">
          {POINTS.map(([icon, text]) => (
            <li key={text}>
              <span className="ops-auth__point-icon">
                <Icon name={icon} size={18} />
              </span>
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="ops-auth__main">
        <form className="ops-auth__card" onSubmit={submit}>
          <p className="ops-eyebrow">Team access</p>
          <h2 className="ops-auth__heading">Sign in to the tracker</h2>
          <p className="ops-auth__sub">
            Use the email and password created for you in the team&apos;s Supabase project.
          </p>

          <Field label="Email" htmlFor="ops-auth-email">
            <input
              id="ops-auth-email"
              className="ops-input"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@tswaanda.com"
              required
            />
          </Field>

          <Field label="Password" htmlFor="ops-auth-password">
            <input
              id="ops-auth-password"
              className="ops-input"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </Field>

          {authError ? (
            <p className="ops-form__error" role="alert">
              {authError}
            </p>
          ) : null}

          <Button type="submit" icon="check" disabled={authBusy} className="ops-auth__submit">
            {authBusy ? "Signing in…" : "Sign in"}
          </Button>

          <p className="ops-auth__fine">
            No account yet? Ask the tracker admin to add your email in{" "}
            <strong>Supabase → Authentication → Users</strong>.
          </p>
        </form>
      </section>
    </div>
  );
}
