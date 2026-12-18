import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import AuthBar from "../components/AuthBar";
import { FloatNotes, Mascot } from "../components/Icons";

export default function Callback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "logging in · scrobbler";
    const code = searchParams.get("code");
    if (!code) {
      setError("Discord didn't send back a login code.");
      return;
    }
    fetch(`/api/auth-discord?code=${code}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          navigate(data.hasLastfm ? `/user/${data.lastfmUsername}` : "/link-required");
        } else {
          setError(data.error || "Authentication failed");
        }
      })
      .catch((err) => {
        console.error("Auth error:", err);
        setError("We couldn't reach the login service.");
      });
  }, [searchParams, navigate]);

  return (
    <div className="auth">
      <AuthBar />
      <main className="auth-main" id="main">
        <FloatNotes />
        <div className="auth-card auth-card--narrow">
          <Mascot className="mascot--corner" />
          {error ? (
            <>
              <h1 className="auth-title auth-title--md">that login didn't work</h1>
              <p className="auth-lede">{error} Try logging in again.</p>
              <div className="auth-actions">
                <a href="/" className="btn">
                  back to login
                </a>
              </div>
            </>
          ) : (
            <>
              <h1 className="auth-title auth-title--md">logging you in</h1>
              <p className="auth-lede">one second, checking with discord…</p>
              <div className="auth-eq" style={{ position: "static", marginTop: 26, width: "fit-content" }} aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
