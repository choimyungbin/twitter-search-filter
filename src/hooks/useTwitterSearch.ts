import { useQuery } from "@tanstack/react-query";
import { SearchFilters, SearchResult, ApiError } from "@/types";

async function fetchTweets(filters: SearchFilters): Promise<SearchResult> {
  const params = new URLSearchParams();

  params.set("keyword", filters.keyword);
  params.set("tab", filters.tab);
  params.set("max", String(filters.max));

  if (filters.from) params.set("from", filters.from);
  if (filters.since) params.set("since", filters.since);
  if (filters.until) params.set("until", filters.until);
  if (filters.lang) params.set("lang", filters.lang);
  if (filters.hasLinks) params.set("hasLinks", "true");
  if (filters.hasMedia) params.set("hasMedia", "true");
  if (filters.excludeRetweets) params.set("excludeRetweets", "true");
  if (filters.useFilter) params.set("useFilter", "true");
  if (filters.filterMode) params.set("filterMode", filters.filterMode);
  if (filters.topN) params.set("topN", String(filters.topN));
  if (filters.minScore) params.set("minScore", String(filters.minScore));
  if (filters.weights) {
    params.set("likesWeight", String(filters.weights.likes));
    params.set("retweetsWeight", String(filters.weights.retweets));
    params.set("repliesWeight", String(filters.weights.replies));
    params.set("bookmarksWeight", String(filters.weights.bookmarks));
    params.set("viewsLogWeight", String(filters.weights.views_log));
  }

  const res = await fetch(`/api/tweets?${params.toString()}`);
  const json = await res.json();

  if (!res.ok) {
    throw json.error as ApiError;
  }

  return json as SearchResult;
}

export function useTwitterSearch(filters: SearchFilters | null) {
  return useQuery({
    queryKey: ["tweets", filters],
    queryFn: () => fetchTweets(filters!),
    enabled: !!filters && filters.keyword.trim().length > 0,
  });
}
