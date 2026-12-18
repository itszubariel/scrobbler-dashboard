import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getUserInfo } from "../lib/lastfm";
import { getCachedDataSync } from "../lib/cache";
import { SECTIONS, sectionPath } from "../lib/sections";
import { toggleTheme } from "../lib/theme";
import Overview from "../components/Overview";
import Charts from "../components/Charts";
import RecentTracks from "../components/RecentTracks";
import Taste from "../components/Taste";
import Wrapped from "../components/Wrapped";
import Discover from "../components/Discover";
import Insights from "../components/Insights";
import Streaks from "../components/Streaks";
import InfoModal from "../components/InfoModal";
import CommandPalette from "../components/CommandPalette";
import { Icon, ThemeIcons } from "../components/Icons";
import { ModalProvider, useModal } from "../context/ModalContext";

const TABS = ["overview", "recent", "charts", "discover"];

export default function Dashboard() {
  const { username } = useParams<{ username: string }>();
  if (!username) return null;
  return (
    <ModalProvider username={username}>
      <Shell username={username} />
    </ModalProvider>
  );
}

function Shell({ username }: { username: string }) {
  const { section: param } = useParams<{ section?: string }>();
  const navigate = useNavigate();
  const { modal, openModal } = useModal();
  const section = SECTIONS.find((s) => s.id === param)?.id ?? "overview";
  const [user, setUser] = useState<any>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [confirmOut, setConfirmOut] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [palette, setPalette] = useState(false);

  useEffect(() => {
    const cached = getCachedDataSync<any>(`overview-v2-${username}`);
    if (cached?.user) {
      setUser(cached.user);
      return;
    }
    getUserInfo(username).then((data) => setUser(data.user));
  }, [username]);

  useEffect(() => {
    document.title = `${section} · scrobbler`;
  }, [section]);

  const go = useCallback(
    (id: string) => navigate(sectionPath(username, id)),
    [navigate, username],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const typing = !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((p) => !p);
        return;
      }
      if (typing || e.metaKey || e.ctrlKey || e.altKey || palette || modal) return;
      if (e.key === "/") {
        e.preventDefault();
        setPalette(true);
        return;
      }
      if (e.key.toLowerCase() === "t") {
        toggleTheme();
        return;
      }
      const hit = SECTIONS.find((s) => s.key === e.key);
      if (hit) go(hit.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, palette, modal]);

  useEffect(() => {
    if (!profileOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest(".sidebar-profile-wrapper")) {
        setProfileOpen(false);
        setConfirmOut(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [profileOpen]);

  async function logout() {
    try {
      await fetch("/api/auth-logout", { method: "POST", credentials: "include" });
      navigate("/");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  }

  return (
    <div className="dashboard-layout">
      <header className="tn">
        <Link className="tn-brand" to={sectionPath(username, "overview")}>
          <img src="/logo.png" alt="" width={30} height={30} />
          <span>scrobbler</span>
        </Link>

        <nav className="tn-links" aria-label="Sections">
          {SECTIONS.map((s) => (
            <Link
              key={s.id}
              to={sectionPath(username, s.id)}
              className={section === s.id ? "tn-link active" : "tn-link"}
              aria-current={section === s.id ? "page" : undefined}
              title={`${s.label} (${s.key})`}
            >
              <Icon name={s.id} className="tn-link-icon" />
              <span>{s.label}</span>
            </Link>
          ))}
        </nav>

        <div className="tn-tools">
          <button className="tn-search" onClick={() => setPalette(true)} aria-label="Jump to…">
            <Icon name="search" width={16} height={16} />
            <kbd>/</kbd>
          </button>
          <button className="icon-btn" onClick={toggleTheme} aria-label="Toggle dark mode">
            <ThemeIcons />
          </button>
            {user ? (
          <div className="sidebar-profile-wrapper">
            <button className="sidebar-profile-btn" onClick={() => setProfileOpen((o) => !o)}>
              <img src={user.image?.[1]?.["#text"]} alt="" className="sidebar-profile-avatar" />
              <div className="sidebar-profile-info">
                <span className="sidebar-profile-name">{user.name}</span>
                <span className="sidebar-profile-scrobbles">
                  {Number(user.playcount).toLocaleString()} scrobbles
                </span>
              </div>
            </button>
            {profileOpen ? (
              <div className="sidebar-profile-dropdown">
                <img src={user.image?.[2]?.["#text"]} alt="" className="profile-dropdown-avatar" />
                <p className="profile-dropdown-name">{user.name}</p>
                <p className="profile-dropdown-scrobbles">
                  {Number(user.playcount).toLocaleString()} scrobbles
                </p>
                {user.country && user.country !== "None" ? (
                  <p className="profile-dropdown-meta">{user.country}</p>
                ) : null}
                <p className="profile-dropdown-meta">
                  since {new Date(Number(user.registered?.unixtime) * 1000).getFullYear()}
                </p>
                <a href={user.url} target="_blank" rel="noopener noreferrer" className="profile-dropdown-link">
                  view on last.fm →
                </a>
                {confirmOut ? (
                  <div className="profile-dropdown-confirm">
                    <span>log out?</span>
                    <button onClick={logout}>yes</button>
                    <button onClick={() => setConfirmOut(false)}>no</button>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmOut(true)}
                    className="profile-dropdown-link profile-dropdown-danger"
                  >
                    log out
                  </button>
                )}
              </div>
            ) : null}
          </div>
          ) : (
            <div className="skeleton-input tn-skel" />
          )}
        </div>
      </header>

      {drawer ? (
        <div className="sheet-wrap">
          <div className="sidebar-backdrop" onClick={() => setDrawer(false)} />
          <div className="sheet">
            <button className="sidebar-close-btn" onClick={() => setDrawer(false)} aria-label="Close menu">
              <Icon name="close" width={14} height={14} />
            </button>
            {SECTIONS.map((s) => (
              <Link
                key={s.id}
                to={sectionPath(username, s.id)}
                className={section === s.id ? "sheet-link active" : "sheet-link"}
                onClick={() => setDrawer(false)}
              >
                <Icon name={s.id} />
                {s.label}
              </Link>
            ))}
            <div className="sheet-bot">
              <a href="https://scrobbler.top" target="_blank" rel="noopener noreferrer">the bot</a>
              <a href="https://scrobbler.top/invite" target="_blank" rel="noopener noreferrer">invite to discord</a>
            </div>
          </div>
        </div>
      ) : null}

      <main className="dashboard-content-area" id="main">
        <div key={section} data-s={section}>
          <div className="sec-sticker" aria-hidden="true">
            <Icon name={section} />
          </div>
          {section === "overview" && <Overview username={username} />}
          {section === "recent" && <RecentTracks username={username} />}
          {section === "charts" && <Charts username={username} />}
          {section === "taste" && <Taste username={username} />}
          {section === "streaks" && <Streaks username={username} />}
          {section === "insights" && <Insights username={username} />}
          {section === "discover" && <Discover username={username} />}
          {section === "wrapped" && <Wrapped username={username} />}
        </div>
      </main>

      <nav className="mobile-tabs" aria-label="Sections">
        {TABS.map((id) => (
          <Link
            key={id}
            to={sectionPath(username, id)}
           
            className={section === id ? "mobile-tab active" : "mobile-tab"}
          >
            <Icon name={id} />
            {id}
          </Link>
        ))}
        <button className={TABS.includes(section) ? "mobile-tab" : "mobile-tab active"} onClick={() => setDrawer(true)}>
          <Icon name="more" />
          more
        </button>
      </nav>

      <InfoModal />
      {palette ? (
        <CommandPalette
          onClose={() => setPalette(false)}
          onGo={go}
          onOpen={(type, name) => openModal(type, name)}
        />
      ) : null}
    </div>
  );
}
