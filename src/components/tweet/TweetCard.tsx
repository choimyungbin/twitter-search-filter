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

interface TweetCardProps {
  tweet: Tweet;
}

export default function TweetCard({ tweet }: TweetCardProps) {
  const [expanded, setExpanded] = useState(false);

  const body = expanded ? (tweet.full_text ?? tweet.text) : tweet.text;
  const isLong = (tweet.full_text ?? tweet.text).length > tweet.text.length;

  return (
    <article className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md">
      {/* Author */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          {tweet.author.profile_image_url ? (
            <img
              src={tweet.author.profile_image_url}
              alt={tweet.author.name}
              className="h-10 w-10 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-600">
              {tweet.author.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <p className="text-sm font-semibold text-gray-900">{tweet.author.name}</p>
            <p className="text-xs text-gray-500">@{tweet.author.screen_name}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {tweet.score !== undefined && (
            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-600">
              Score {Math.round(tweet.score)}
            </span>
          )}
          <a
            href={tweet.url}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-blue-500"
            title="Open tweet"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        </div>
      </div>

      {/* Retweet notice */}
      {tweet.is_retweet && (
        <p className="mt-2 text-xs text-gray-400">
          RT @{tweet.retweeted_tweet?.author.screen_name}
        </p>
      )}

      {/* Tweet body */}
      <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-gray-800">{body}</p>

      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="mt-1 text-xs font-medium text-blue-500 hover:text-blue-600"
        >
          {expanded ? "Show less" : "Show more"}
        </button>
      )}

      {/* Media */}
      {tweet.media && tweet.media.length > 0 && (
        <div className={`mt-3 grid gap-1 ${tweet.media.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
          {tweet.media.map((m, i) => (
            <a key={i} href={m.url} target="_blank" rel="noopener noreferrer">
              <img
                src={m.preview_url ?? m.url}
                alt=""
                className="w-full rounded-xl object-cover"
                style={{ maxHeight: "280px" }}
              />
            </a>
          ))}
        </div>
      )}

      {/* Quoted tweet */}
      {tweet.is_quote && tweet.quoted_tweet && (
        <div className="mt-3 rounded-xl border border-gray-200 p-3">
          <p className="text-xs font-semibold text-gray-600">
            @{tweet.quoted_tweet.author.screen_name}
          </p>
          <p className="mt-1 text-xs text-gray-700">{tweet.quoted_tweet.text}</p>
        </div>
      )}

      {/* Metrics */}
      <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-gray-50 pt-3 text-xs text-gray-500">
        <span title="Replies">
          💬 {formatNumber(tweet.metrics.replies)}
        </span>
        <span title="Retweets">
          🔁 {formatNumber(tweet.metrics.retweets)}
        </span>
        <span title="Likes">
          ❤️ {formatNumber(tweet.metrics.likes)}
        </span>
        <span title="Bookmarks">
          🔖 {formatNumber(tweet.metrics.bookmarks)}
        </span>
        {tweet.metrics.views !== undefined && (
          <span title="Views">
            👁 {formatNumber(tweet.metrics.views)}
          </span>
        )}
        <span className="ml-auto text-gray-400">{formatDate(tweet.created_at)}</span>
      </div>
    </article>
  );
}
