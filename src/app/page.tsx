import Link from "next/link";
import { fetchMumbaiNews, summariseToWordLimit } from "@/lib/news";

const CATEGORY_LABELS: Record<string, string> = {
  civic: "Civic",
  traffic: "Traffic",
  events: "Events",
  weather: "Weather",
  "real-estate": "Real Estate",
  crime: "Crime",
};

const CATEGORY_DISPLAY_ORDER = [
  "civic",
  "traffic",
  "events",
  "weather",
  "real-estate",
  "crime",
] as const;

const formatDate = (rawDate: string) => {
  const parsed = new Date(rawDate);
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  }).format(parsed);
};

const formatDayTag = (rawDate: string) => {
  const parsed = new Date(rawDate);
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(parsed);
};

export default async function Home() {
  const newsItems = await fetchMumbaiNews();
  const [topStory, ...rest] = newsItems;

  if (!topStory) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-950 px-6 text-center text-neutral-200">
        <p className="max-w-xl text-lg">
          Mumbai updates are temporarily unavailable. Please refresh in a few
          minutes for the latest verified headlines.
        </p>
      </div>
    );
  }

  const summary = summariseToWordLimit(
    `${topStory.title}. ${topStory.cleanedDescription}`,
    80,
  );

  const usedLinks = new Set<string>([topStory.link]);
  const categoryPicks = CATEGORY_DISPLAY_ORDER.map((category) => {
    const match = newsItems.find(
      (item) =>
        item.categories.includes(category) && !usedLinks.has(item.link),
    );
    if (match) {
      usedLinks.add(match.link);
      return { category, item: match };
    }

    const fallback = rest.find((item) => !usedLinks.has(item.link));
    if (fallback) {
      usedLinks.add(fallback.link);
      return { category, item: fallback };
    }

    return { category, item: undefined };
  });

  const supportingStories = newsItems
    .filter((item) => !usedLinks.has(item.link))
    .slice(0, 6);

  return (
    <div className="min-h-screen bg-neutral-950 py-14 text-neutral-100">
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-12 px-6 sm:px-10 lg:px-0">
        <section
          aria-label="Instagram styled highlight"
          className="mx-auto w-full max-w-3xl rounded-[40px] bg-gradient-to-br from-yellow-400 via-yellow-200 to-white p-[3px] shadow-[0_20px_60px_rgba(0,0,0,0.45)]"
        >
          <div className="relative flex aspect-[4/5] w-full flex-col justify-between overflow-hidden rounded-[36px] bg-neutral-900">
            <div className="absolute inset-0 bg-[url('/mumbai.jpg')] bg-cover bg-center opacity-35 mix-blend-screen" />
            <div className="relative grid gap-6 p-8 sm:p-10">
              <div className="flex items-center justify-between text-sm font-semibold uppercase tracking-[0.2em] text-neutral-950">
                <span className="rounded-full bg-white/90 px-4 py-2 text-neutral-900">
                  Mumbai • {formatDayTag(topStory.pubDate)}
                </span>
                <span className="rounded-full bg-neutral-900/80 px-3 py-2 text-yellow-300">
                  ⚡️🚇🌧️
                </span>
              </div>
              <div className="flex flex-col gap-4">
                <h2 className="text-3xl font-black uppercase tracking-wide text-yellow-300 sm:text-4xl">
                  {topStory.title}
                </h2>
                <p className="max-w-lg text-base leading-relaxed text-neutral-50 sm:text-lg">
                  {summary}
                </p>
              </div>
            </div>
            <div className="relative space-y-4 bg-gradient-to-t from-neutral-950/95 via-neutral-950/70 to-transparent p-8 sm:p-10">
              <div className="flex items-center justify-between text-xs uppercase tracking-[0.4em] text-yellow-200">
                <span>{formatDate(topStory.pubDate)}</span>
                <span>Verified Local Desk</span>
              </div>
              <p className="text-sm font-semibold uppercase tracking-[0.4em] text-white/90">
                #MumbaiNews #MumbaiUpdates #MumbaiCity #BreakingNews #LocalMumbai
              </p>
            </div>
          </div>
        </section>

        <section aria-label="Category briefs" className="grid gap-6 lg:grid-cols-3">
          {categoryPicks.map(({ category, item }) => (
            <article
              key={category}
              className="flex flex-col gap-4 rounded-3xl border border-yellow-200/40 bg-neutral-900/70 p-6 shadow-lg"
            >
              <div className="text-xs font-semibold uppercase tracking-[0.3em] text-yellow-300">
                {CATEGORY_LABELS[category] ?? category}
              </div>
              {item ? (
                <>
                  <Link
                    href={item.link}
                    target="_blank"
                    className="text-lg font-bold text-white transition hover:text-yellow-200"
                  >
                    {item.title}
                  </Link>
                  <p className="text-sm text-neutral-300">
                    {summariseToWordLimit(item.cleanedDescription, 35)}
                  </p>
                  <span className="text-xs uppercase tracking-[0.2em] text-yellow-200/80">
                    {formatDayTag(item.pubDate)}
                  </span>
                </>
              ) : (
                <p className="text-sm text-neutral-400">
                  Fresh updates loading shortly. Check back for the latest{" "}
                  {CATEGORY_LABELS[category]?.toLowerCase()} briefing.
                </p>
              )}
            </article>
          ))}
        </section>

        {supportingStories.length > 0 && (
          <section
            aria-label="More Mumbai headlines"
            className="rounded-3xl border border-neutral-700 bg-neutral-900/60 p-6"
          >
            <h3 className="text-xl font-semibold text-yellow-200">
              More Mumbai headlines
            </h3>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {supportingStories.map((story) => (
                <li
                  key={story.link}
                  className="rounded-2xl border border-neutral-800 bg-neutral-950/70 p-5 transition hover:border-yellow-200/40 hover:bg-neutral-900/80"
                >
                  <Link
                    href={story.link}
                    target="_blank"
                    className="text-base font-semibold text-white transition hover:text-yellow-200"
                  >
                    {story.title}
                  </Link>
                  <p className="mt-3 text-sm text-neutral-400">
                    {summariseToWordLimit(story.cleanedDescription, 40)}
                  </p>
                  <div className="mt-3 text-xs uppercase tracking-[0.2em] text-neutral-500">
                    {formatDayTag(story.pubDate)}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </div>
  );
}
