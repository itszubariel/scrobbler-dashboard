import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthBar from "../components/AuthBar";
import { FloatNotes, Mascot } from "../components/Icons";

const STEPS = [
  <>
    Open Discord and find the <strong>scrobbler bot</strong>
  </>,
  <>
    Run the <code>/link</code> command
  </>,
  <>Follow the bot's steps to connect your Last.fm account</>,
  <>Come back here and refresh this page</>,
];

export default function LinkRequired() {
  const navigate = useNavigate();
  const [discordUsername, setDiscordUsername] = useState("");

  useEffect(() => {
    document.title = "link last.fm · scrobbler";
    fetch("/api/auth-check")
      .then((res) => res.json())
      .then((data) => {
        if (!data.authenticated) {
          navigate("/");
        } else if (data.hasLastfm) {
          navigate(`/user/${data.lastfmUsername}`);
        } else {
          setDiscordUsername(data.discordUsername);
        }
      })
      .catch(() => {
        navigate("/");
      });
  }, [navigate]);

  return (
    <div className="auth">
      <AuthBar />
      <main className="auth-main" id="main">
        <FloatNotes />
        <div className="auth-card auth-card--narrow">
          <Mascot className="mascot--corner" />
          <h1 className="auth-title auth-title--md">link your last.fm first</h1>
          <p className="auth-lede">
            Hey {discordUsername ? <strong>{discordUsername}</strong> : "there"}, the dashboard reads your Last.fm
            listening, so the scrobbler bot needs to know your account before you can use it.
          </p>
          <ol className="auth-steps">
            {STEPS.map((s, i) => (
              <li key={i} style={{ "--i": i } as React.CSSProperties}>
                <span>{s}</span>
              </li>
            ))}
          </ol>
          <div className="auth-actions">
            <a href="https://scrobbler.top/invite" target="_blank" rel="noopener noreferrer" className="btn">
              add the bot to discord
            </a>
            <button onClick={() => window.location.reload()} className="btn btn-secondary">
              I linked it, refresh
            </button>
          </div>
          <p className="auth-foot">
            Not you? <a href="/">go back to login</a>
          </p>
        </div>
      </main>
    </div>
  );
}
