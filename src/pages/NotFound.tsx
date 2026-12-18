import { useEffect } from "react";
import { Link } from "react-router-dom";
import AuthBar from "../components/AuthBar";
import { FloatNotes, Mascot } from "../components/Icons";

export default function NotFound() {
  useEffect(() => {
    document.title = "page not found · scrobbler";
  }, []);

  return (
    <div className="auth">
      <AuthBar />
      <main className="auth-main" id="main">
        <FloatNotes />
        <div className="auth-card auth-card--narrow nf-card">
          <Mascot className="mascot--corner" />
          <p className="nf-num" aria-hidden="true">404</p>
          <h1 className="auth-title auth-title--md">that page isn't here</h1>
          <p className="auth-lede">The link may be old or mistyped. Your dashboard is one click away.</p>
          <div className="auth-actions">
            <Link to="/" className="btn">
              go to the dashboard
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
