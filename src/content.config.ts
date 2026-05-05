import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const submissionsCollection = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/submissions" }),
  schema: z.object({
    title: z.string(),
    creator: z.string(),
    creatorLink: z.string().optional(),
    using: z.array(z.string()).optional(),
    githubLink: z.string().optional(),
    itchioLink: z.string().optional(),
    devlogPrefix: z.string().optional(),
    wip: z.boolean().default(false),
    example: z.boolean().default(false),
    updated: z.coerce.date(),
  }),
});

const updatesCollection = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/updates" }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    draft: z.boolean().default(false),
  }),
});

const devlogsCollection = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/devlogs" }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
  }),
});

export const collections = {
  submissions: submissionsCollection,
  updates: updatesCollection,
  devlogs: devlogsCollection,
};
