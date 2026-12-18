import { toggleTheme } from "../lib/theme";
import { ThemeIcons } from "./Icons";

export default function AuthBar() {
  return (
    <header className="auth-bar">
      <a className="auth-brand" href="/">
        <img src="/logo.png" alt="" width={28} height={28} />
        scrobbler
      </a>
      <div className="auth-bar-right">
        <a className="btn btn-secondary" href="https://scrobbler.top" style={{ padding: "7px 18px", fontSize: "0.88rem" }}>
          main site
        </a>
        <button className="icon-btn" onClick={toggleTheme} aria-label="Toggle dark mode">
          <ThemeIcons />
        </button>
      </div>
    </header>
  );
}
