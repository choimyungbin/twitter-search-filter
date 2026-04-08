"use client";

import { useState } from "react";
import { SearchFilters } from "@/types";

const LANGUAGES = [
  { value: "", label: "All Languages" },
  { value: "en", label: "English" },
  { value: "ko", label: "Korean" },
  { value: "ja", label: "Japanese" },
  { value: "zh", label: "Chinese" },
  { value: "es", label: "Spanish" },
  { value: "fr", label: "French" },
  { value: "de", label: "German" },
];

const DEFAULT_WEIGHTS = {
  likes: 1.0,
  retweets: 3.0,
  replies: 2.0,
  bookmarks: 5.0,
  views_log: 0.5,
};

const DEFAULT_FILTERS: Omit<SearchFilters, "keyword"> = {
  tab: "Latest",
  max: 20,
  from: "",
  since: "",
  until: "",
  lang: "",
  hasLinks: false,
  hasMedia: false,
  excludeRetweets: false,
  useFilter: false,
  filterMode: "topN",
  topN: 20,
  minScore: 50,
  weights: { ...DEFAULT_WEIGHTS },
};

interface FilterPanelProps {
  onSearch: (filters: SearchFilters) => void;
  isLoading: boolean;
}

export default function FilterPanel({ onSearch, isLoading }: FilterPanelProps) {
  const [keyword, setKeyword] = useState("");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showWeights, setShowWeights] = useState(false);

  function update<K extends keyof typeof filters>(key: K, value: (typeof filters)[K]) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!keyword.trim()) return;
    onSearch({ keyword: keyword.trim(), ...filters });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Main search bar */}
      <div className="flex gap-2">
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Search tweets..."
          className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm shadow-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
        />
        <button
          type="submit"
          disabled={isLoading || !keyword.trim()}
          className="rounded-xl bg-blue-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-600 disabled:opacity-50"
        >
          {isLoading ? "Searching..." : "Search"}
        </button>
      </div>

      {/* Tab selector */}
      <div className="flex gap-1 rounded-xl bg-gray-100 p-1">
        {(["Latest", "Top", "Photos", "Videos"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => update("tab", tab)}
            className={`flex-1 rounded-lg py-2 text-xs font-medium transition ${
              filters.tab === tab
                ? "bg-white text-blue-600 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Quick filters row */}
      <div className="flex flex-wrap gap-2">
        <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2">
          <label className="text-xs font-medium text-gray-600">From</label>
          <input
            type="text"
            value={filters.from}
            onChange={(e) => update("from", e.target.value)}
            placeholder="@username"
            className="w-28 text-xs outline-none"
          />
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2">
          <label className="text-xs font-medium text-gray-600">Lang</label>
          <select
            value={filters.lang}
            onChange={(e) => update("lang", e.target.value)}
            className="text-xs outline-none"
          >
            {LANGUAGES.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2">
          <label className="text-xs font-medium text-gray-600">Max</label>
          <input
            type="number"
            min={1}
            max={200}
            value={filters.max}
            onChange={(e) => update("max", Number(e.target.value))}
            className="w-16 text-xs outline-none"
          />
        </div>

        <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2">
          <input
            type="checkbox"
            checked={filters.excludeRetweets}
            onChange={(e) => update("excludeRetweets", e.target.checked)}
            className="accent-blue-500"
          />
          <span className="text-xs font-medium text-gray-600">No RTs</span>
        </label>

        <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2">
          <input
            type="checkbox"
            checked={filters.hasMedia}
            onChange={(e) => update("hasMedia", e.target.checked)}
            className="accent-blue-500"
          />
          <span className="text-xs font-medium text-gray-600">Has Media</span>
        </label>

        <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2">
          <input
            type="checkbox"
            checked={filters.hasLinks}
            onChange={(e) => update("hasLinks", e.target.checked)}
            className="accent-blue-500"
          />
          <span className="text-xs font-medium text-gray-600">Has Links</span>
        </label>
      </div>

      {/* Advanced toggle */}
      <button
        type="button"
        onClick={() => setShowAdvanced((v) => !v)}
        className="text-xs font-medium text-blue-500 hover:text-blue-600"
      >
        {showAdvanced ? "Hide advanced filters ▲" : "Show advanced filters ▼"}
      </button>

      {showAdvanced && (
        <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-4">
          {/* Date range */}
          <div className="flex flex-wrap gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-500">Since</label>
              <input
                type="date"
                value={filters.since}
                onChange={(e) => update("since", e.target.value)}
                className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs outline-none focus:border-blue-400"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-500">Until</label>
              <input
                type="date"
                value={filters.until}
                onChange={(e) => update("until", e.target.value)}
                className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs outline-none focus:border-blue-400"
              />
            </div>
          </div>

          {/* Ranking filter */}
          <div className="space-y-3">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={filters.useFilter}
                onChange={(e) => update("useFilter", e.target.checked)}
                className="accent-blue-500"
              />
              <span className="text-sm font-medium text-gray-700">Enable ranking filter</span>
            </label>

            {filters.useFilter && (
              <div className="ml-6 space-y-3">
                {/* Filter mode */}
                <div className="flex gap-1 rounded-lg bg-gray-100 p-1">
                  {(["topN", "score", "all"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => update("filterMode", mode)}
                      className={`flex-1 rounded-md py-1 text-xs font-medium transition ${
                        filters.filterMode === mode
                          ? "bg-white text-blue-600 shadow-sm"
                          : "text-gray-500"
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>

                {filters.filterMode === "topN" && (
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-gray-600">Top N</label>
                    <input
                      type="number"
                      min={1}
                      value={filters.topN}
                      onChange={(e) => update("topN", Number(e.target.value))}
                      className="w-20 rounded border border-gray-200 px-2 py-1 text-xs outline-none"
                    />
                  </div>
                )}

                {filters.filterMode === "score" && (
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-gray-600">Min score</label>
                    <input
                      type="number"
                      min={0}
                      value={filters.minScore}
                      onChange={(e) => update("minScore", Number(e.target.value))}
                      className="w-20 rounded border border-gray-200 px-2 py-1 text-xs outline-none"
                    />
                  </div>
                )}

                {/* Weights */}
                <button
                  type="button"
                  onClick={() => setShowWeights((v) => !v)}
                  className="text-xs text-blue-500 hover:text-blue-600"
                >
                  {showWeights ? "Hide weights ▲" : "Customize weights ▼"}
                </button>

                {showWeights && (
                  <div className="grid grid-cols-2 gap-3">
                    {(
                      [
                        ["likes", "Likes"],
                        ["retweets", "Retweets"],
                        ["replies", "Replies"],
                        ["bookmarks", "Bookmarks"],
                        ["views_log", "Views (log)"],
                      ] as const
                    ).map(([key, label]) => (
                      <div key={key} className="flex flex-col gap-1">
                        <label className="text-xs text-gray-500">
                          {label}: {filters.weights?.[key]}
                        </label>
                        <input
                          type="range"
                          min={0}
                          max={10}
                          step={0.5}
                          value={filters.weights?.[key] ?? DEFAULT_WEIGHTS[key]}
                          onChange={(e) =>
                            update("weights", {
                              ...DEFAULT_WEIGHTS,
                              ...filters.weights,
                              [key]: Number(e.target.value),
                            })
                          }
                          className="accent-blue-500"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </form>
  );
}
