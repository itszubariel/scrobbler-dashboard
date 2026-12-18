import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  getUserInfo,
  getTopArtists,
  getTopTracks,
  getRecentTracks,
  cleanImage,
} from "../lib/lastfm";
import {
  cachedFetch,
  getCachedDataSync,
  getMemoryCache,
  setMemoryCache,
  CACHE_TTL,
} from "../lib/cache";
import { sectionPath } from "../lib/sections";
import { useCountUp } from "../lib/useCountUp";
import { SkeletonOverview } from "./SkeletonLoader";
import { useModal } from "../context/ModalContext";

interface Props {
  username: string;
}

interface OverviewData {
  user: any;
  topArtist: any;
  topTrack: any;
  topArtists: any[];
}

const POLL_MS = 30000;

async function fetchArtistImage(artistName: string): Promise<string | null> {
  try {
    const res = await fetch(`/api/deezer-image?artist=${encodeURIComponent(artistName)}`);
    const data = await res.json();
    return data.imageUrl || null;
  } catch {
    return null;
  }
}

async function fetchTrackImage(trackName: string, artistName: string): Promise<string | null> {
  try {
    const query = `${artistName} ${trackName}`;
    const res = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&entity=song&limit=1`,
    );
    const data = await res.json();
    if (data.results?.[0]?.artworkUrl100) {
      return data.results[0].artworkUrl100.replace("100x100bb", "600x600bb");
    }
    return null;
  } catch {
    return null;
  }
}

function timeAgo(uts: string): string {
  const s = Math.max(1, Math.floor(Date.now() / 1000 - Number(uts)));
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

export default function Overview({ username }: Props) {
  const { openModal } = useModal();
  const [overviewData, setOverviewData] = useState<OverviewData | null>(
    () => getCachedDataSync<OverviewData>(`overview-v2-${username}`) || null,
  );
  const [recent, setRecent] = useState<any[] | null>(
    () => getMemoryCache<any[]>(`recent-six-${username}`) || null,
  );
  const [bio, setBio] = useState<string>(() => getCachedDataSync<string>(`bio-${username}`) || "");

  useEffect(() => {
    try {
      const bioKey = `scrobbler_cache_bio-${username}`;
      const stored = localStorage.getItem(bioKey);
      if (stored && !JSON.parse(stored).data) localStorage.removeItem(bioKey);
    } catch {}

    cachedFetch<OverviewData>(
      `overview-v2-${username}`,
      async () => {
        const [userRes, artistsRes, tracksRes] = await Promise.all([
          getUserInfo(username),
          getTopArtists(username, "overall", "5"),
          getTopTracks(username, "overall", "1"),
        ]);
        const artists = artistsRes.topartists?.artist || [];
        const rawTrack = tracksRes.toptracks?.track?.[0] || null;
        const topArtistRaw = artists[0] || null;
        const [artistImage, trackImage] = await Promise.all([
          topArtistRaw ? fetchArtistImage(topArtistRaw.name) : Promise.resolve(null),
          rawTrack ? fetchTrackImage(rawTrack.name, rawTrack.artist?.name || "") : Promise.resolve(null),
        ]);
        return {
          user: userRes.user,
          topArtist: topArtistRaw ? { ...topArtistRaw, image: artistImage } : null,
          topTrack: rawTrack ? { ...rawTrack, image: trackImage } : null,
          topArtists: artists,
        };
      },
      CACHE_TTL.TOP_ARTISTS,
    ).then(setOverviewData);

    cachedFetch(
      `bio-${username}`,
      async () => {
        try {
          const artistsData = await getTopArtists(username, "overall", "5");
          const artists = artistsData.topartists?.artist || [];
          const topArtistNames = artists.map((a: any) => a.name).join(", ");
          const tagCounts: Record<string, number> = {};
          await Promise.all(
            artists.map(async (a: any) => {
              try {
                const res = await fetch(
                  `https://ws.audioscrobbler.com/2.0/?method=artist.getTopTags&artist=${encodeURIComponent(a.name)}&api_key=${import.meta.env.VITE_LASTFM_API_KEY}&format=json`,
                );
                const d = await res.json();
                (d.toptags?.tag?.slice(0, 3) || []).forEach((t: any) => {
                  const name = t.name.toLowerCase();
                  tagCounts[name] = (tagCounts[name] || 0) + 1;
                });
              } catch {}
            }),
          );
          const topGenres = Object.entries(tagCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([name]) => name)
            .join(", ");
          const userInfo = await getUserInfo(username);
          const res = await fetch(
            `/.netlify/functions/generate-bio?topArtists=${encodeURIComponent(topArtistNames)}&topGenres=${encodeURIComponent(topGenres)}&totalScrobbles=${userInfo.user.playcount}`,
          );
          const bioData = await res.json();
          return bioData.bio || "";
        } catch {
          return "";
        }
      },
      6 * 60 * 60 * 1000,
    ).then((text) => {
      if (text) setBio(text);
    });
  }, [username]);

  useEffect(() => {
    let alive = true;
    const load = () => {
      if (document.hidden) return;
      getRecentTracks(username, "6")
        .then((data) => {
          if (!alive) return;
          const list = data.recenttracks?.track || [];
          setMemoryCache(`recent-six-${username}`, list);
          setRecent(list);
        })
        .catch(() => {
          if (alive) setRecent((r) => r ?? []);
        });
    };
    load();
    const id = window.setInterval(load, POLL_MS);
    return () => {
      alive = false;
      window.clearInterval(id);
    };
  }, [username]);

  const scrobbles = Number(overviewData?.user?.playcount) || 0;
  const counted = useCountUp(scrobbles);

  if (!overviewData) return <SkeletonOverview />;

  const { user, topArtist, topTrack, topArtists } = overviewData;
  const joined = Number(user?.registered?.unixtime) * 1000;
  const days = joined > 0 ? Math.max(1, Math.floor((Date.now() - joined) / 86400000)) : 0;
  const perDay = days ? Math.round((scrobbles / days) * 10) / 10 : 0;
  const maxPlays = Number(topArtists?.[0]?.playcount) || 1;
  const now = recent?.[0];
  const live = now?.["@attr"]?.nowplaying === "true";
  const nowImage = cleanImage(now?.image?.[3]?.["#text"]) || cleanImage(now?.image?.[2]?.["#text"]);
  const rest = (recent ?? []).slice(1, 6).filter((t: any) => t?.date?.uts);

  return (
    <div className="overview-page">
      <div className="overview-banner">
        <img
          src={user?.image?.[3]?.["#text"] || user?.image?.[2]?.["#text"]}
          alt=""
          className="overview-banner-avatar"
        />
        <div className="overview-banner-info">
          <h1 className="overview-banner-name">{user?.name}</h1>
          <p className="overview-banner-scrobbles">{counted.toLocaleString()} scrobbles</p>
          {bio ? (
            <p className="overview-bio">
              {bio}
              <small>ai generated</small>
            </p>
          ) : (
            <div className="overview-banner-meta">
              {user?.country && user.country !== "None" ? <span>{user.country}</span> : null}
              {joined > 0 ? <span>member since {new Date(joined).getFullYear()}</span> : null}
            </div>
          )}
        </div>
      </div>

      <div className="overview-stats-row">
        <div className="overview-stat-card-large">
          {topArtist?.image ? (
            <img src={topArtist.image} alt="" className="overview-stat-card-img" />
          ) : (
            <div className="overview-stat-card-placeholder">{topArtist?.name?.charAt(0) || "—"}</div>
          )}
          <div className="overview-stat-card-content">
            <p className="overview-stat-card-label">top artist</p>
            <button
              className="overview-stat-card-title overview-stat-card-link"
              onClick={() => topArtist && openModal("artist", topArtist.name)}
            >
              {topArtist?.name || "—"}
            </button>
            {topArtist ? (
              <p className="overview-stat-card-subtitle">{Number(topArtist.playcount).toLocaleString()} plays</p>
            ) : null}
          </div>
        </div>

        <div className="overview-stat-card-large">
          {topTrack?.image ? (
            <img src={topTrack.image} alt="" className="overview-stat-card-img" />
          ) : (
            <div className="overview-stat-card-placeholder">{topTrack?.name?.charAt(0) || "—"}</div>
          )}
          <div className="overview-stat-card-content">
            <p className="overview-stat-card-label">top track</p>
            <button
              className="overview-stat-card-title overview-stat-card-link"
              onClick={() => topTrack && openModal("track", topTrack.name, topTrack.artist?.name)}
            >
              {topTrack?.name || "—"}
            </button>
            {topTrack ? (
              <p className="overview-stat-card-subtitle">{Number(topTrack.playcount).toLocaleString()} plays</p>
            ) : null}
          </div>
        </div>

        <div className="overview-stat-card-large overview-stat-card-simple">
          <p className="overview-stat-card-label">average per day</p>
          <p className="overview-stat-card-number">{perDay.toLocaleString()}</p>
          <span className="overview-stat-card-unit">scrobbles</span>
        </div>

        <div className="overview-stat-card-large overview-stat-card-simple">
          <p className="overview-stat-card-label">listening for</p>
          <p className="overview-stat-card-number">{days.toLocaleString()}</p>
          <span className="overview-stat-card-unit">days</span>
        </div>
      </div>

      <div className="overview-grid">
        <section className="overview-panel">
          <div className="overview-panel-head">
            <h2 className="overview-panel-title">{live ? "playing now" : "last played"}</h2>
            <Link className="overview-panel-link" to={sectionPath(username, "recent")}>
              see all
            </Link>
          </div>

          {recent === null ? (
            <div className="recent-header-card">
              <div className="skeleton-image" style={{ width: 92, height: 92, flex: "none" }} />
              <div style={{ flex: 1 }}>
                <div className="skeleton-text" style={{ width: 90, marginBottom: 12 }} />
                <div className="skeleton-text" style={{ width: "70%", height: 18, marginBottom: 10 }} />
                <div className="skeleton-text" style={{ width: "45%" }} />
              </div>
            </div>
          ) : now ? (
            <div className="recent-header-card">
              {nowImage ? (
                <img src={nowImage} alt="" className="recent-header-art" />
              ) : (
                <div className="recent-header-placeholder">{now.name?.charAt(0) || "—"}</div>
              )}
              <div className="recent-header-content">
                <div className="recent-header-label">
                  {live ? (
                    <span className="live-eq" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </span>
                  ) : null}
                  {live ? "now playing" : "last played"}
                </div>
                <div className="recent-header-title">
                  <button
                    className="recent-header-name"
                    onClick={() => openModal("track", now.name, now.artist?.["#text"])}
                  >
                    {now.name}
                  </button>
                </div>
                <button
                  className="recent-header-artist"
                  onClick={() => openModal("artist", now.artist?.["#text"] || "")}
                >
                  {now.artist?.["#text"]}
                </button>
                {now.album?.["#text"] ? <div className="recent-header-album">{now.album["#text"]}</div> : null}
              </div>
              {live ? <div className="recent-header-pulse" /> : null}
            </div>
          ) : (
            <p className="streaks-empty">nothing scrobbled yet</p>
          )}

          <div className="ov-recent">
            {rest.map((t: any, i: number) => (
              <div key={`${t.name}-${t.date.uts}-${i}`} className="recent-list-row">
                <div className="recent-list-info">
                  <button
                    className="recent-list-title"
                    onClick={() => openModal("track", t.name, t.artist?.["#text"])}
                  >
                    {t.name}
                  </button>
                  <button
                    className="recent-list-artist"
                    onClick={() => openModal("artist", t.artist?.["#text"] || "")}
                  >
                    {t.artist?.["#text"]}
                  </button>
                </div>
                <p className="recent-list-time">{timeAgo(t.date.uts)}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="overview-panel">
          <div className="overview-panel-head">
            <h2 className="overview-panel-title">top artists</h2>
            <Link className="overview-panel-link" to={sectionPath(username, "charts")}>
              all charts
            </Link>
          </div>
          {(topArtists ?? []).map((a: any, i: number) => (
            <div key={a.name} className="ov-row" style={{ "--i": i } as React.CSSProperties}>
              <span className="ov-rank">{i + 1}</span>
              <button className="ov-name" onClick={() => openModal("artist", a.name)}>
                {a.name}
              </button>
              <span className="ov-meta">{Number(a.playcount).toLocaleString()}</span>
              <div className="ov-bar">
                <i style={{ width: `${(Number(a.playcount) / maxPlays) * 100}%` }} />
              </div>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
