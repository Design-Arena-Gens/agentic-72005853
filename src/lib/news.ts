import { XMLParser } from "fast-xml-parser";

export type RawNewsItem = {
  title: string;
  link: string;
  pubDate: string;
  description?: string;
  category?: string | string[];
};

export type CategorisedNewsItem = RawNewsItem & {
  cleanedDescription: string;
  categories: NewsCategory[];
};

export type NewsCategory =
  | "civic"
  | "traffic"
  | "events"
  | "weather"
  | "real-estate"
  | "crime"
  | "general";

const RSS_URL = "https://timesofindia.indiatimes.com/rssfeeds/-2128838597.cms";

const CATEGORY_KEYWORDS: Record<Exclude<NewsCategory, "general">, RegExp[]> = {
  civic: [
    /bmc/i,
    /civic/i,
    /municipal/i,
    /infrastructure/i,
    /water supply/i,
    /sanitation/i,
    /metro/i,
    /roadwork/i,
  ],
  traffic: [/traffic/i, /congestion/i, /accident/i, /highway/i, /junction/i],
  events: [
    /festival/i,
    /event/i,
    /celebration/i,
    /concert/i,
    /exhibition/i,
    /carnival/i,
  ],
  weather: [/rain/i, /monsoon/i, /temperature/i, /humidity/i, /forecast/i],
  "real-estate": [/real estate/i, /property/i, /housing/i, /builder/i, /flat/i],
  crime: [/crime/i, /police/i, /arrest/i, /assault/i, /fraud/i, /custody/i],
};

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "",
});

const stripHtml = (value: string | undefined) =>
  value
    ? value
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
    : "";

const detectCategories = (item: RawNewsItem): NewsCategory[] => {
  const text = `${item.title} ${item.description ?? ""}`.toLowerCase();
  const matches: NewsCategory[] = [];

  for (const [category, patterns] of Object.entries(CATEGORY_KEYWORDS)) {
    if (patterns.some((pattern) => pattern.test(text))) {
      matches.push(category as NewsCategory);
    }
  }

  if (matches.length === 0) {
    matches.push("general");
  }

  return matches;
};

export async function fetchMumbaiNews(): Promise<CategorisedNewsItem[]> {
  const response = await fetch(RSS_URL, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; AgenticNewsBot/1.0)" },
    next: { revalidate: 300 },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch RSS feed: ${response.statusText}`);
  }

  const xml = await response.text();
  const parsed = parser.parse(xml);

  const items: RawNewsItem[] = parsed?.rss?.channel?.item ?? [];

  return items.slice(0, 20).map((item) => {
    const cleanedDescription = stripHtml(item.description);
    const categories = detectCategories(item);

    return {
      ...item,
      cleanedDescription,
      categories,
    };
  });
}

export const summariseToWordLimit = (text: string, maxWords = 80) => {
  const words = text.split(/\s+/);
  if (words.length <= maxWords) {
    return text.trim();
  }

  const truncated = words.slice(0, maxWords).join(" ").trim();
  return truncated.replace(/[.,;:!?-]*$/, "") + "…";
};

