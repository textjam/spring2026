import type { APIRoute } from "astro";

import rss from "@astrojs/rss";
import { getCollection } from "astro:content";

export const GET: APIRoute = async function GET({ site }) {
  if (!site) throw new Error("no site");

  const BASE = import.meta.env.BASE_URL;

  const updates = await getCollection("updates", ({ data }) => !data.draft);
  const submissions = await getCollection("submissions");
  const devlogs = await getCollection("devlogs");

  const items = [
    ...updates.map(({ id, data }) => ({
      title: `update - ${data.title}`,
      pubDate: data.date,
      link: `${BASE}updates/${id}/`,
    })),
    ...submissions.map(({ id, data }) => ({
      title: `submission - ${data.title} by ${data.creator}`,
      pubDate: data.updated,
      link: `${BASE}submissions/${id}/`,
    })),
    ...devlogs.map(({ id, data }) => ({
      title: `devlog - ${id.split("/")[0]} - ${data.title}`,
      pubDate: data.date,
      link: `${BASE}devlogs/${id}/`,
    })),
  ].sort((a, b) => (a.pubDate > b.pubDate ? -1 : 1));

  return rss({
    title: "textjam spring2026",
    description: "everything from the spring 2026 textjam",
    site: site.toString(),
    items,
  });
};
