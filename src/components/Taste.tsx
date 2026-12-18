import { useEffect, useState } from "react";
import { getTopArtists } from "../lib/lastfm";
import { cachedFetch, getCachedDataSync, CACHE_TTL } from "../lib/cache";
import { SkeletonTaste } from "./SkeletonLoader";
import { useModal } from "../context/ModalContext";

interface Props {
  username: string;
}

const COLORS = [
  "var(--d1)",
  "var(--d2)",
  "var(--d3)",
  "var(--d4)",
  "var(--d5)",
  "var(--d6)",
];

const BLOCKED_TAGS = [
  "seen live",
  "favorites",
  "favourite",
  "favorite",
  "owned",
];

function isYearTag(tag: string): boolean {
  return /^\d{4}$/.test(tag);
}

export default function Taste({ username }: Props) {
  const { openModal } = useModal();
  const [genres, setGenres] = useState<{ name: string; percentage: number }[]>(
    () => {
      const cached = getCachedDataSync<{ name: string; percentage: number }[]>(
        `taste-${username}`,
      );
      return cached || [];
    },
  );
  const [loading, setLoading] = useState(genres.length === 0);

  useEffect(() => {
    cachedFetch(
      `taste-${username}`,
      async () => {
        const data = await getTopArtists(username, "overall", "50");
        const artists = data.topartists?.artist || [];

        const artistNames = new Set(
          artists.map((a: any) => a.name.toLowerCase()),
        );

        const tagWeights: Record<string, number> = {};

        await Promise.all(
          artists.map(async (artist: any) => {
            const playcount = Number(artist.playcount) || 0;

            try {
              const tags = await cachedFetch(
                `artist-tags-${artist.name}`,
                async () => {
                  const res = await fetch(
                    `https://ws.audioscrobbler.com/2.0/?method=artist.getTopTags&artist=${encodeURIComponent(artist.name)}&api_key=${import.meta.env.VITE_LASTFM_API_KEY}&format=json`,
                  );
                  const d = await res.json();
                  return d.toptags?.tag?.slice(0, 3) || [];
                },
                CACHE_TTL.TASTE,
              );

              tags.forEach((t: any) => {
                const tagName = t.name.toLowerCase();

                if (BLOCKED_TAGS.includes(tagName)) return;
                if (isYearTag(tagName)) return;
                if (artistNames.has(tagName)) return;

                tagWeights[tagName] = (tagWeights[tagName] || 0) + playcount;
              });
            } catch {}
          }),
        );

        const sortedTags = Object.entries(tagWeights)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 50);

        const totalWeight = sortedTags.reduce(
          (sum, [_, weight]) => sum + weight,
          0,
        );

        const genresWithPercentages = sortedTags.map(([name, weight]) => ({
          name,
          percentage:
            totalWeight > 0 ? Math.round((weight / totalWeight) * 100) : 0,
        }));

        return genresWithPercentages;
      },
      CACHE_TTL.TASTE,
    ).then((data) => {
      if (JSON.stringify(data) !== JSON.stringify(genres)) {
        setGenres(data);
      }
      setLoading(false);
    });
  }, [username]);

  if (loading) return <SkeletonTaste />;

  const maxPercentage = genres[0]?.percentage || 1;

  return (
    <div className="taste-section">
      <div className="section-header">
        <h2 className="section-title">taste</h2>
        <p className="section-subtitle">
          your music personality, broken down by genre
        </p>
      </div>
      <div className="taste-container">
        <div className="taste-list">
          {genres.map((g, i) => (
            <div key={i} className="taste-row">
              <span className="taste-rank">{i + 1}</span>
              <button
                className="taste-name taste-name-link"
                onClick={() => openModal("genre", g.name)}
              >
                {g.name}
              </button>
              <div className="taste-track">
                <div
                  className="taste-fill"
                  style={{
                    width: `${(g.percentage / maxPercentage) * 100}%`,
                    background: COLORS[i % COLORS.length],
                  }}
                />
              </div>
              <span className="taste-pct">
                {g.percentage}%
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="page-based-on">
        based on top 50 artists • weighted by playcount
      </div>
    </div>
  );
}
