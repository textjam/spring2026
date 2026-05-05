import type { APIRoute } from "astro";

import rss from "@astrojs/rss";
import { getCollection } from "astro:content";

export const GET: APIRoute = async function GET({ site }) {
  if (!site) throw new Error("no site");

  const updates = await getCollection("updates", ({ data }) => !data.draft);

  return rss({
    title: "textjam spring2026 - updates",
    description: "updates from the spring 2026 textjam",
    site: site.toString(),
    items: updates.map(({ id, data }) => ({
      title: data.title,
      pubDate: data.date,
      link: `${import.meta.env.BASE_URL}updates/${id}/`,
    })),
  });
};
