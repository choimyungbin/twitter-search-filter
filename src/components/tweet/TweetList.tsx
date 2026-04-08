"use client";

import { Tweet, ApiError, ExportFormat, SearchResult } from "@/types";
import TweetCard from "./TweetCard";

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function tweetsToCSV(tweets: Tweet[]): string {
  const headers = ["id", "created_at", "author", "screen_name", "text", "likes", "retweets", "replies", "bookmarks", "views", "url"];
  const rows = tweets.map((t) => [
    t.id,
    t.created_at,
    t.author.name,
    t.author.screen_name,
    `"${(t.full_text ?? t.text).replace(/"/g, '""')}"`,
    t.metrics.likes,
    t.metrics.retweets,
    t.metrics.replies,
    t.metrics.bookmarks,
    t.metrics.views ?? "",
    t.url,
  ]);
  return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
}

function tweetsToYAML(result: SearchResult): string {
  // Simple YAML serializer (no external dep)
  function val(v: unknown, indent = 0): string {
    const pad = " ".repeat(indent);
    if (v === null || v === undefined) return "null";
    if (typeof v === "boolean") return String(v);
    if (typeof v === "number") return String(v);
    if (typeof v === "string") {
      if (v.includes("\n") || v.includes(":") || v.includes('"') || v.includes("'"))
        return `|\n${v.split("\n").map((l) => `${pad}  ${l}`).join("\n")}`;
      return v;
    }
    if (Array.isArray(v)) {
      if (v.length === 0) return "[]";
      return v.map((item) => `\n${pad}- ${val(item, indent + 2)}`).join("");
    }
    if (typeof v === "object") {
      return Object.entries(v as Record<string, unknown>)
        .map(([k, value]) => {
          const rendered = val(value, indent + 2);
          const isBlock = rendered.startsWith("\n") || rendered.includes("\n");
          return `\n${pad}${k}:${isBlock ? rendered : " " + rendered}`;
        })
        .join("");
    }
    return String(v);
  }
  return `tweets:${val(result.tweets, 0)}\ntotal: ${result.total}\nfetchedAt: ${result.fetchedAt}\n`;
}

const EXPORT_STYLES: Record<ExportFormat, string> = {
  json: "#FFE566",
  yaml: "#A8E6CF",
  csv:  "#FFD3B6",
};

interface TweetListProps {
  result: SearchResult | undefined;
  isLoading: boolean;
  error: ApiError | null;
}

export default function TweetList({ result, isLoading, error }: TweetListProps) {
  function handleExport(format: ExportFormat) {
    if (!result) return;
    const ts = new Date().toISOString().slice(0, 19).replace(/:/g, "-");
    if (format === "json") {
      downloadFile(JSON.stringify(result.tweets, null, 2), `tweets-${ts}.json`, "application/json");
    } else if (format === "yaml") {
      downloadFile(tweetsToYAML(result), `tweets-${ts}.yaml`, "text/yaml");
    } else {
      downloadFile(tweetsToCSV(result.tweets), `tweets-${ts}.csv`, "text/csv");
    }
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center gap-4 py-20">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-black border-t-[#FFE566]" />
        <p className="text-sm font-bold">Fetching tweets...</p>
      </div>
    );
  }

  if (error) {
    const messages: Record<string, string> = {
      not_authenticated: "Browser cookies not found. Log in to x.com in Chrome and try again.",
      rate_limited: "Rate limit hit. Wait a moment and try again.",
      cli_error: "twitter-cli not installed. Run: uv tool install twitter-cli",
      invalid_input: "Invalid search parameters.",
      not_found: "No results found.",
      api_error: "Twitter API error. Please retry.",
    };
    return (
      <div className="rounded-2xl border-2 border-black bg-[#FFAAA5] p-6 text-center shadow-[4px_4px_0_#000]">
        <p className="text-sm font-black text-black">{messages[error.code] ?? error.message}</p>
      </div>
    );
  }

  if (!result) return null;

  return (
    <div className="space-y-4">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <span className="rounded-lg border-2 border-black bg-black px-3 py-1.5 text-xs font-black text-white shadow-[2px_2px_0_#FFE566]">
          {result.total} tweet{result.total !== 1 ? "s" : ""}
        </span>
        <div className="flex gap-2">
          {(["json", "yaml", "csv"] as ExportFormat[]).map((fmt) => (
            <button
              key={fmt}
              onClick={() => handleExport(fmt)}
              className="rounded-lg border-2 border-black px-3 py-1.5 text-xs font-black shadow-[3px_3px_0_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#000]"
              style={{ background: EXPORT_STYLES[fmt] }}
            >
              ↓ {fmt.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {result.tweets.length === 0 ? (
        <div className="rounded-2xl border-2 border-black bg-white py-16 text-center shadow-[4px_4px_0_#000]">
          <p className="text-2xl">🤷</p>
          <p className="mt-2 text-sm font-bold">No tweets matched your search.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {result.tweets.map((tweet) => (
            <TweetCard key={tweet.id} tweet={tweet} />
          ))}
        </div>
      )}
    </div>
  );
}
