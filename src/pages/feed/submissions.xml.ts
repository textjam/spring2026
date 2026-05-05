import type { APIRoute } from "astro";

import rss from "@astrojs/rss";
import { getCollection } from "astro:content";

export const GET: APIRoute = async function GET({ site }) {
  if (!site) throw new Error("no site");

  const submissions = await getCollection("submissions");

  return rss({
    title: "textjam spring2026 - submissions",
    description: "submissions to the spring 2026 textjam",
    site: site.toString(),
    items: submissions.map(({ id, data }) => ({
      title: `${data.title} by ${data.creator}`,
      pubDate: data.updated,
      link: `${import.meta.env.BASE_URL}submissions/${id}/`,
    })),
  });
};
