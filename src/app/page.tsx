"use client";

import { useState, useCallback, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import FilterPanel from "@/components/FilterPanel";
import TweetList from "@/components/tweet/TweetList";
import { useTwitterSearch } from "@/hooks/useTwitterSearch";
import { SearchFilters, ApiError } from "@/types";

function SearchPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeFilters, setActiveFilters] = useState<SearchFilters | null>(null);

  useEffect(() => {
    const kw = searchParams.get("q");
    if (!kw) return;
    const restored: SearchFilters = {
      keyword: kw,
      tab: (searchParams.get("tab") as SearchFilters["tab"]) ?? "Latest",
      max: Number(searchParams.get("max") ?? 20),
      from: searchParams.get("from") ?? undefined,
      since: searchParams.get("since") ?? undefined,
      until: searchParams.get("until") ?? undefined,
      lang: searchParams.get("lang") ?? undefined,
      hasLinks: searchParams.get("hasLinks") === "true",
      hasMedia: searchParams.get("hasMedia") === "true",
      excludeRetweets: searchParams.get("excludeRetweets") === "true",
      useFilter: searchParams.get("useFilter") === "true",
      filterMode: (searchParams.get("filterMode") as SearchFilters["filterMode"]) ?? undefined,
    };
    setActiveFilters(restored);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = useCallback(
    (filters: SearchFilters) => {
      setActiveFilters(filters);
      const params = new URLSearchParams();
      params.set("q", filters.keyword);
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
      router.push(`?${params.toString()}`, { scroll: false });
    },
    [router]
  );

  const { data, isLoading, error } = useTwitterSearch(activeFilters);

  return (
    <main className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b-4 border-black bg-[#FFE566]">
        <div className="mx-auto max-w-2xl px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-black bg-black text-white shadow-[3px_3px_0_#FFE566]">
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight text-black">Tweet Search</h1>
              <p className="text-xs font-medium text-black/60">no API key · browser cookie auth</p>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-2xl space-y-5 px-4 py-6">
        {/* Filter card */}
        <div className="rounded-2xl border-2 border-black bg-white p-5 shadow-[6px_6px_0_#000]">
          <FilterPanel onSearch={handleSearch} isLoading={isLoading} />
        </div>

        {/* Results */}
        <TweetList
          result={data}
          isLoading={isLoading}
          error={error ? (error as unknown as ApiError) : null}
        />
      </div>
    </main>
  );
}

export default function Page() {
  return (
    <Suspense>
      <SearchPage />
    </Suspense>
  );
}
