import { execFile } from "child_process";
import { promisify } from "util";
import { SearchFilters, SearchResult, Tweet, TwitterUser } from "@/types";
import { homedir } from "os";
import { join } from "path";

const execFileAsync = promisify(execFile);

// Ensure ~/.local/bin (uv tool install path) is in PATH for Node.js server
const EXTRA_PATH = [
  join(homedir(), ".local", "bin"),
  "/opt/homebrew/bin",
  "/usr/local/bin",
];

function buildEnv(): NodeJS.ProcessEnv {
  const existingPath = process.env.PATH ?? "";
  const paths = [...EXTRA_PATH, existingPath].filter(Boolean);

  const env: NodeJS.ProcessEnv = {
    ...process.env,
    PATH: paths.join(":"),
  };

  if (process.env.TWITTER_BROWSER) env.TWITTER_BROWSER = process.env.TWITTER_BROWSER;
  if (process.env.TWITTER_CHROME_PROFILE) env.TWITTER_CHROME_PROFILE = process.env.TWITTER_CHROME_PROFILE;
  if (process.env.TWITTER_PROXY) env.TWITTER_PROXY = process.env.TWITTER_PROXY;

  return env;
}

function buildSearchArgs(filters: SearchFilters): string[] {
  const args: string[] = ["search"];

  if (filters.keyword) args.push(filters.keyword);
  if (filters.tab) args.push("-t", filters.tab);
  if (filters.from) args.push("--from", filters.from);
  if (filters.since) args.push("--since", filters.since);
  if (filters.until) args.push("--until", filters.until);
  if (filters.lang) args.push("--lang", filters.lang);
  if (filters.hasLinks) args.push("--has", "links");
  if (filters.hasMedia) args.push("--has", "media");
  if (filters.excludeRetweets) args.push("--exclude", "retweets");
  if (filters.max) args.push("--max", String(filters.max));
  if (filters.useFilter) args.push("--filter");

  args.push("--json");
  return args;
}

// Map CLI camelCase fields → our snake_case Tweet type
// CLI output: { ok, schema_version, data: [ { id, text, author: { screenName, profileImageUrl }, metrics, createdAtISO, isRetweet, ... } ] }
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapTweet(raw: any): Tweet {
  const author: TwitterUser = {
    id: raw.author?.id ?? "",
    name: raw.author?.name ?? "",
    screen_name: raw.author?.screenName ?? "",
    profile_image_url: raw.author?.profileImageUrl,
    verified: raw.author?.verified ?? false,
    followers_count: raw.author?.followersCount,
    following_count: raw.author?.followingCount,
    description: raw.author?.description,
  };

  const tweet: Tweet = {
    id: raw.id,
    text: raw.text ?? "",
    full_text: raw.fullText ?? raw.text ?? "",
    created_at: raw.createdAtISO ?? raw.createdAt ?? "",
    author,
    metrics: {
      likes: raw.metrics?.likes ?? 0,
      retweets: raw.metrics?.retweets ?? 0,
      replies: raw.metrics?.replies ?? 0,
      bookmarks: raw.metrics?.bookmarks ?? 0,
      views: raw.metrics?.views,
      quotes: raw.metrics?.quotes,
    },
    media: (raw.media ?? []).map((m: any) => ({
      type: m.type ?? "photo",
      url: m.url ?? m.mediaUrl ?? "",
      preview_url: m.previewUrl ?? m.thumbnailUrl,
    })),
    url: `https://x.com/${author.screen_name}/status/${raw.id}`,
    is_retweet: raw.isRetweet ?? false,
    is_quote: raw.isQuote ?? false,
    lang: raw.lang,
    score: raw.score ?? undefined,
  };

  if (raw.retweetedTweet) tweet.retweeted_tweet = mapTweet(raw.retweetedTweet);
  if (raw.quotedTweet) tweet.quoted_tweet = mapTweet(raw.quotedTweet);

  return tweet;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseTweetOutput(raw: string): Tweet[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  let parsed: any;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    throw new Error(`Failed to parse twitter-cli output: ${trimmed.slice(0, 300)}`);
  }

  // Format: { ok: true, data: [...] }
  if (parsed?.data && Array.isArray(parsed.data)) {
    return parsed.data.map(mapTweet);
  }
  // Format: plain array
  if (Array.isArray(parsed)) {
    return parsed.map(mapTweet);
  }
  // Format: { tweets: [...] }
  if (parsed?.tweets && Array.isArray(parsed.tweets)) {
    return parsed.tweets.map(mapTweet);
  }

  return [];
}

export async function searchTweets(filters: SearchFilters): Promise<SearchResult> {
  const args = buildSearchArgs(filters);
  const env = buildEnv();

  try {
    const { stdout, stderr } = await execFileAsync("twitter", args, {
      env,
      timeout: 60_000,
      maxBuffer: 10 * 1024 * 1024,
    });

    if (stderr && (stderr.includes("not_authenticated") || stderr.includes("401"))) {
      throw { code: "not_authenticated", message: "Browser cookies not found or expired." };
    }

    const tweets = parseTweetOutput(stdout);

    return {
      tweets,
      total: tweets.length,
      filters,
      fetchedAt: new Date().toISOString(),
    };
  } catch (err: unknown) {
    if (err && typeof err === "object" && "code" in err) throw err;

    const message = err instanceof Error ? err.message : String(err);

    if (message.includes("not_authenticated") || message.includes("401") || message.includes("403")) {
      throw { code: "not_authenticated", message: "Browser cookies not found or expired. Please log in to x.com in Chrome." };
    }
    if (message.includes("429")) {
      throw { code: "rate_limited", message: "Twitter rate limit hit. Please wait and try again." };
    }
    if (message.includes("ENOENT")) {
      throw { code: "cli_error", message: "twitter-cli not found. Run: uv tool install twitter-cli" };
    }

    throw { code: "api_error", message };
  }
}
