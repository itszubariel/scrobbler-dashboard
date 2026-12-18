import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AuthBar from "../components/AuthBar";
import { FloatNotes, Mascot } from "../components/Icons";

const POINTS = [
  "see what's playing now, live",
  "charts, taste and streaks across every time range",
  "your wrapped, any time you want it",
];

export default function Home() {
  const navigate = useNavigate();
  const devUser = import.meta.env.VITE_DEV_BYPASS_USER;

  useEffect(() => {
    document.title = "log in · scrobbler";
    if (devUser) {
      navigate(`/user/${devUser}`);
      return;
    }
    fetch("/api/auth-check", { credentials: "include" })
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated && data.lastfmUsername) {
          navigate(`/user/${data.lastfmUsername}`);
        }
      })
      .catch(() => {});
  }, [navigate, devUser]);

  const loginUrl = `https://discord.com/oauth2/authorize?client_id=${import.meta.env.VITE_DISCORD_CLIENT_ID}&redirect_uri=${encodeURIComponent(window.location.origin + "/callback")}&response_type=code&scope=identify`;

  return (
    <div className="auth">
      <AuthBar />
      <main className="auth-main" id="main">
        <FloatNotes />
        <div className="auth-card">
          <div>
            <h1 className="auth-title">your stats, one login away</h1>
            <p className="auth-lede">
              log in with discord and your scrobbler dashboard opens straight to your listening.
            </p>
            <ul className="auth-points">
              {POINTS.map((p, i) => (
                <li key={p} style={{ "--i": i } as React.CSSProperties}>
                  <i>{i + 1}</i>
                  {p}
                </li>
              ))}
            </ul>
            <div className="auth-actions">
              <a href={loginUrl} className="btn">
                log in with discord
              </a>
            </div>
          </div>
          <div className="auth-disc">
            <Mascot />
            <div className="auth-eq" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
