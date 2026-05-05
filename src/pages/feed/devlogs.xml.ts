import type { APIRoute } from "astro";

import rss from "@astrojs/rss";
import { getCollection } from "astro:content";

export const GET: APIRoute = async function GET({ site }) {
  if (!site) throw new Error("no site");

  const devlogs = await getCollection("devlogs");

  return rss({
    title: "textjam spring2026 - devlogs",
    description: "all devlogs from the spring 2026 textjam",
    site: site.toString(),
    items: devlogs.map(({ id, data }) => ({
      title: `${id.split("/")[0]} devlog - ${data.title}`,
      pubDate: data.date,
      link: `${import.meta.env.BASE_URL}devlogs/${id}/`,
    })),
  });
};
