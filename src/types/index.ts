export interface TwitterUser {
  id: string;
  name: string;
  screen_name: string;
  profile_image_url?: string;
  verified?: boolean;
  followers_count?: number;
  following_count?: number;
  description?: string;
}

export interface TwitterMedia {
  type: "photo" | "video" | "gif";
  url: string;
  preview_url?: string;
}

export interface Tweet {
  id: string;
  text: string;
  full_text?: string;
  created_at: string;
  author: TwitterUser;
  metrics: {
    likes: number;
    retweets: number;
    replies: number;
    bookmarks: number;
    views?: number;
    quotes?: number;
  };
  media?: TwitterMedia[];
  url: string;
  is_retweet?: boolean;
  retweeted_tweet?: Tweet;
  is_quote?: boolean;
  quoted_tweet?: Tweet;
  lang?: string;
  score?: number;
}

export interface SearchFilters {
  keyword: string;
  from?: string;
  tab: "Top" | "Latest" | "Photos" | "Videos";
  since?: string;
  until?: string;
  lang?: string;
  hasLinks?: boolean;
  hasMedia?: boolean;
  excludeRetweets?: boolean;
  max: number;
  useFilter?: boolean;
  filterMode?: "topN" | "score" | "all";
  topN?: number;
  minScore?: number;
  weights?: {
    likes: number;
    retweets: number;
    replies: number;
    bookmarks: number;
    views_log: number;
  };
}

export interface SearchResult {
  tweets: Tweet[];
  total: number;
  filters: SearchFilters;
  fetchedAt: string;
}

export interface ApiError {
  code:
    | "not_authenticated"
    | "not_found"
    | "invalid_input"
    | "rate_limited"
    | "api_error"
    | "cli_error";
  message: string;
}

export type ExportFormat = "json" | "yaml" | "csv";
