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

const TAB_COLORS: Record<string, string> = {
  Latest: "#A8E6CF",
  Top:    "#FFD3B6",
  Photos: "#FFAAA5",
  Videos: "#C9B1FF",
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
      {/* Search bar */}
      <div className="flex gap-2">
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Search tweets..."
          className="flex-1 rounded-xl border-2 border-black bg-white px-4 py-3 text-sm font-medium outline-none placeholder:text-gray-400 focus:shadow-[4px_4px_0_#000] transition-shadow"
        />
        <button
          type="submit"
          disabled={isLoading || !keyword.trim()}
          className="rounded-xl border-2 border-black bg-[#FFE566] px-5 py-3 text-sm font-black shadow-[4px_4px_0_#000] transition hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#000] active:shadow-none disabled:opacity-40"
        >
          {isLoading ? "Searching..." : "Search →"}
        </button>
      </div>

      {/* Tab selector */}
      <div className="flex gap-2">
        {(["Latest", "Top", "Photos", "Videos"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => update("tab", tab)}
            className={`flex-1 rounded-lg border-2 border-black py-2 text-xs font-bold transition ${
              filters.tab === tab
                ? "shadow-[3px_3px_0_#000] translate-x-0 translate-y-0"
                : "bg-white text-black hover:opacity-80"
            }`}
            style={filters.tab === tab ? { background: TAB_COLORS[tab] } : {}}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Quick filters */}
      <div className="flex flex-wrap gap-2">
        {/* From */}
        <div className="flex items-center gap-1 rounded-lg border-2 border-black bg-white px-3 py-2 shadow-[2px_2px_0_#000]">
          <span className="text-xs font-bold text-black">@</span>
          <input
            type="text"
            value={filters.from}
            onChange={(e) => update("from", e.target.value)}
            placeholder="username"
            className="w-20 text-xs font-medium outline-none"
          />
        </div>

        {/* Lang */}
        <div className="flex items-center gap-1 rounded-lg border-2 border-black bg-white px-3 py-2 shadow-[2px_2px_0_#000]">
          <select
            value={filters.lang}
            onChange={(e) => update("lang", e.target.value)}
            className="text-xs font-medium outline-none bg-transparent"
          >
            {LANGUAGES.map((l) => (
              <option key={l.value} value={l.value}>{l.label}</option>
            ))}
          </select>
        </div>

        {/* Max */}
        <div className="flex items-center gap-1 rounded-lg border-2 border-black bg-white px-3 py-2 shadow-[2px_2px_0_#000]">
          <span className="text-xs font-bold">Max</span>
          <input
            type="number"
            min={1}
            max={200}
            value={filters.max}
            onChange={(e) => update("max", Number(e.target.value))}
            className="w-12 text-xs font-medium outline-none text-center"
          />
        </div>

        {/* Toggle chips */}
        {(
          [
            ["excludeRetweets", "No RTs",   "#FFD3B6"],
            ["hasMedia",        "Media",     "#FFAAA5"],
            ["hasLinks",        "Links",     "#C9B1FF"],
          ] as const
        ).map(([key, label, color]) => (
          <button
            key={key}
            type="button"
            onClick={() => update(key, !filters[key])}
            className={`rounded-lg border-2 border-black px-3 py-2 text-xs font-bold transition ${
              filters[key]
                ? "shadow-[3px_3px_0_#000]"
                : "bg-white shadow-[2px_2px_0_#000] hover:opacity-80"
            }`}
            style={filters[key] ? { background: color } : {}}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Advanced toggle */}
      <button
        type="button"
        onClick={() => setShowAdvanced((v) => !v)}
        className="text-xs font-bold underline underline-offset-2 hover:opacity-70 transition"
      >
        {showAdvanced ? "Hide advanced ▲" : "Advanced filters ▼"}
      </button>

      {showAdvanced && (
        <div className="space-y-4 rounded-xl border-2 border-black bg-[#F8F8F8] p-4 shadow-[4px_4px_0_#000]">
          {/* Date range */}
          <div className="flex flex-wrap gap-3">
            {(["since", "until"] as const).map((key) => (
              <div key={key} className="flex flex-col gap-1">
                <label className="text-xs font-black uppercase">{key === "since" ? "From" : "Until"}</label>
                <input
                  type="date"
                  value={filters[key]}
                  onChange={(e) => update(key, e.target.value)}
                  className="rounded-lg border-2 border-black bg-white px-3 py-1.5 text-xs font-medium outline-none focus:shadow-[2px_2px_0_#000]"
                />
              </div>
            ))}
          </div>

          {/* Ranking filter */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => update("useFilter", !filters.useFilter)}
              className={`flex items-center gap-2 rounded-lg border-2 border-black px-3 py-2 text-sm font-bold transition ${
                filters.useFilter
                  ? "bg-[#FFE566] shadow-[3px_3px_0_#000]"
                  : "bg-white shadow-[2px_2px_0_#000]"
              }`}
            >
              <span>{filters.useFilter ? "✓" : "○"}</span> Ranking filter
            </button>

            {filters.useFilter && (
              <div className="ml-2 space-y-3">
                <div className="flex gap-1">
                  {(["topN", "score", "all"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => update("filterMode", mode)}
                      className={`flex-1 rounded-lg border-2 border-black py-1.5 text-xs font-bold transition ${
                        filters.filterMode === mode
                          ? "bg-black text-white"
                          : "bg-white hover:opacity-70"
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>

                {filters.filterMode === "topN" && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold">Top</span>
                    <input
                      type="number"
                      min={1}
                      value={filters.topN}
                      onChange={(e) => update("topN", Number(e.target.value))}
                      className="w-16 rounded-lg border-2 border-black px-2 py-1 text-xs font-medium outline-none"
                    />
                    <span className="text-xs font-bold">tweets</span>
                  </div>
                )}

                {filters.filterMode === "score" && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold">Min score</span>
                    <input
                      type="number"
                      min={0}
                      value={filters.minScore}
                      onChange={(e) => update("minScore", Number(e.target.value))}
                      className="w-16 rounded-lg border-2 border-black px-2 py-1 text-xs font-medium outline-none"
                    />
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setShowWeights((v) => !v)}
                  className="text-xs font-bold underline underline-offset-2 hover:opacity-70"
                >
                  {showWeights ? "Hide weights ▲" : "Customize weights ▼"}
                </button>

                {showWeights && (
                  <div className="grid grid-cols-2 gap-3">
                    {(
                      [
                        ["likes",      "❤️ Likes"],
                        ["retweets",   "🔁 Retweets"],
                        ["replies",    "💬 Replies"],
                        ["bookmarks",  "🔖 Bookmarks"],
                        ["views_log",  "👁 Views (log)"],
                      ] as const
                    ).map(([key, label]) => (
                      <div key={key} className="flex flex-col gap-1">
                        <label className="text-xs font-bold">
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
                          className="accent-black"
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
