"use client";

import { useState } from "react";
import { Tweet } from "@/types";

function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Cycle through vivid avatar background colors
const AVATAR_COLORS = ["#FFE566", "#A8E6CF", "#FFD3B6", "#FFAAA5", "#C9B1FF", "#85E3FF"];
function avatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

interface TweetCardProps {
  tweet: Tweet;
}

export default function TweetCard({ tweet }: TweetCardProps) {
  const [expanded, setExpanded] = useState(false);

  const body = expanded ? (tweet.full_text ?? tweet.text) : tweet.text;
  const isLong = (tweet.full_text ?? tweet.text).length > tweet.text.length;

  return (
    <article className="rounded-2xl border-2 border-black bg-white p-5 shadow-[5px_5px_0_#000] transition hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[3px_3px_0_#000]">
      {/* Author row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          {tweet.author.profile_image_url ? (
            <img
              src={tweet.author.profile_image_url}
              alt={tweet.author.name}
              className="h-10 w-10 rounded-xl border-2 border-black object-cover"
            />
          ) : (
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-black text-sm font-black"
              style={{ background: avatarColor(tweet.author.name) }}
            >
              {tweet.author.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <p className="text-sm font-black text-black">{tweet.author.name}</p>
            <p className="text-xs font-medium text-gray-500">@{tweet.author.screen_name}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {tweet.score !== undefined && (
            <span className="rounded-lg border-2 border-black bg-[#A8E6CF] px-2 py-0.5 text-xs font-black shadow-[2px_2px_0_#000]">
              {Math.round(tweet.score)} pts
            </span>
          )}
          <a
            href={tweet.url}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg border-2 border-black bg-white p-1.5 font-bold text-black shadow-[2px_2px_0_#000] transition hover:bg-[#FFE566]"
            title="Open tweet"
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        </div>
      </div>

      {/* RT notice */}
      {tweet.is_retweet && (
        <p className="mt-2 inline-block rounded-md border border-gray-300 bg-gray-50 px-2 py-0.5 text-xs font-medium text-gray-500">
          🔁 RT @{tweet.retweeted_tweet?.author.screen_name}
        </p>
      )}

      {/* Body */}
      <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-black">{body}</p>

      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="mt-1 text-xs font-bold underline underline-offset-2 hover:opacity-60 transition"
        >
          {expanded ? "Show less ▲" : "Show more ▼"}
        </button>
      )}

      {/* Media */}
      {tweet.media && tweet.media.length > 0 && (
        <div className={`mt-3 grid gap-1.5 ${tweet.media.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
          {tweet.media.map((m, i) => (
            <a key={i} href={m.url} target="_blank" rel="noopener noreferrer">
              <img
                src={m.preview_url ?? m.url}
                alt=""
                className="w-full rounded-xl border-2 border-black object-cover"
                style={{ maxHeight: "260px" }}
              />
            </a>
          ))}
        </div>
      )}

      {/* Quoted tweet */}
      {tweet.is_quote && tweet.quoted_tweet && (
        <div className="mt-3 rounded-xl border-2 border-black bg-[#F8F8F8] p-3 shadow-[2px_2px_0_#000]">
          <p className="text-xs font-black text-black">@{tweet.quoted_tweet.author.screen_name}</p>
          <p className="mt-1 text-xs text-gray-700">{tweet.quoted_tweet.text}</p>
        </div>
      )}

      {/* Metrics */}
      <div className="mt-4 flex flex-wrap items-center gap-3 border-t-2 border-black pt-3 text-xs font-bold">
        <span className="flex items-center gap-1">💬 {formatNumber(tweet.metrics.replies)}</span>
        <span className="flex items-center gap-1">🔁 {formatNumber(tweet.metrics.retweets)}</span>
        <span className="flex items-center gap-1">❤️ {formatNumber(tweet.metrics.likes)}</span>
        <span className="flex items-center gap-1">🔖 {formatNumber(tweet.metrics.bookmarks)}</span>
        {tweet.metrics.views !== undefined && (
          <span className="flex items-center gap-1">👁 {formatNumber(tweet.metrics.views)}</span>
        )}
        <span className="ml-auto font-normal text-gray-400">{formatDate(tweet.created_at)}</span>
      </div>
    </article>
  );
}
