import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { searchTweets } from "@/lib/twitter";
import { ApiError } from "@/types";

const searchSchema = z.object({
  keyword: z.string().min(1, "Keyword is required"),
  from: z.string().optional(),
  tab: z.enum(["Top", "Latest", "Photos", "Videos"]).default("Latest"),
  since: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format").optional(),
  until: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format").optional(),
  lang: z.string().optional(),
  hasLinks: z.coerce.boolean().optional(),
  hasMedia: z.coerce.boolean().optional(),
  excludeRetweets: z.coerce.boolean().optional(),
  max: z.coerce.number().int().min(1).max(200).default(20),
  useFilter: z.coerce.boolean().optional(),
  filterMode: z.enum(["topN", "score", "all"]).optional(),
  topN: z.coerce.number().int().min(1).optional(),
  minScore: z.coerce.number().min(0).optional(),
  likesWeight: z.coerce.number().min(0).optional(),
  retweetsWeight: z.coerce.number().min(0).optional(),
  repliesWeight: z.coerce.number().min(0).optional(),
  bookmarksWeight: z.coerce.number().min(0).optional(),
  viewsLogWeight: z.coerce.number().min(0).optional(),
});

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const raw = Object.fromEntries(searchParams.entries());

  const parsed = searchSchema.safeParse(raw);
  if (!parsed.success) {
    const error: ApiError = {
      code: "invalid_input",
      message: parsed.error.issues.map((e) => e.message).join("; "),
    };
    return NextResponse.json({ error }, { status: 400 });
  }

  const data = parsed.data;

  const filters = {
    keyword: data.keyword,
    from: data.from,
    tab: data.tab,
    since: data.since,
    until: data.until,
    lang: data.lang,
    hasLinks: data.hasLinks,
    hasMedia: data.hasMedia,
    excludeRetweets: data.excludeRetweets,
    max: data.max,
    useFilter: data.useFilter,
    filterMode: data.filterMode,
    topN: data.topN,
    minScore: data.minScore,
    weights:
      data.likesWeight !== undefined
        ? {
            likes: data.likesWeight ?? 1.0,
            retweets: data.retweetsWeight ?? 3.0,
            replies: data.repliesWeight ?? 2.0,
            bookmarks: data.bookmarksWeight ?? 5.0,
            views_log: data.viewsLogWeight ?? 0.5,
          }
        : undefined,
  };

  try {
    const result = await searchTweets(filters);
    return NextResponse.json(result);
  } catch (err: unknown) {
    const apiError = err as ApiError;
    const status =
      apiError.code === "not_authenticated"
        ? 401
        : apiError.code === "rate_limited"
        ? 429
        : apiError.code === "invalid_input"
        ? 400
        : apiError.code === "not_found"
        ? 404
        : 500;

    return NextResponse.json({ error: apiError }, { status });
  }
}
