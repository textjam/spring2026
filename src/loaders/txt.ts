import type { Loader } from "astro/loaders";
import { readdir, readFile } from "node:fs/promises";
import { join, relative, extname } from "node:path";
import { fileURLToPath } from "node:url";

interface TxtLoaderOptions {
  base: string;
}

function parseFrontmatter(content: string): {
  data: Record<string, unknown>;
  body: string;
} {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return { data: {}, body: content };
  }

  const [, frontmatterStr, body] = match;
  const data: Record<string, unknown> = {};

  for (const line of frontmatterStr.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    // handle yaml arrays (indented lines starting with -)
    const arrayMatch = trimmed.match(/^- (.+)$/);
    if (arrayMatch) {
      // append to the last key
      const lastKey = Object.keys(data).at(-1);
      if (lastKey && Array.isArray(data[lastKey])) {
        (data[lastKey] as string[]).push(arrayMatch[1].trim());
      }
      continue;
    }

    const colonIdx = trimmed.indexOf(":");
    if (colonIdx === -1) continue;

    const key = trimmed.slice(0, colonIdx).trim();
    const rawValue = trimmed.slice(colonIdx + 1).trim();

    if (rawValue === "") {
      // next lines might be array items
      data[key] = [];
    } else if (rawValue === "true" || rawValue === "True") {
      data[key] = true;
    } else if (rawValue === "false" || rawValue === "False") {
      data[key] = false;
    } else if (/^\d{4}-\d{2}-\d{2}$/.test(rawValue)) {
      data[key] = rawValue;
    } else {
      data[key] = rawValue;
    }
  }

  return { data, body: body.trimStart() };
}

function renderTxt(body: string): string {
  return body
    // links: [text](url) -> <a href="url">text</a>
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
    // bold+italic: ***text*** or ___text___
    .replace(/\*{3}([^*]+)\*{3}/g, "<b><i>$1</i></b>")
    .replace(/_{3}([^_]+)_{3}/g, "<b><i>$1</i></b>")
    // bold: **text** or __text__
    .replace(/\*{2}([^*]+)\*{2}/g, "<b>$1</b>")
    .replace(/_{2}([^_]+)_{2}/g, "<b>$1</b>")
    // italic: *text* or _text_ (but not inside URLs or already-processed HTML)
    .replace(/(?<![a-zA-Z0-9/])\*([^*]+)\*(?![a-zA-Z0-9])/g, "<i>$1</i>")
    .replace(/(?<![a-zA-Z0-9/])_([^_]+)_(?![a-zA-Z0-9])/g, "<i>$1</i>")
    // headers: # text -> <b>text</b> (at start of line)
    .replace(/^#{3}\s+(.+)$/gm, "<b>$1</b>")
    .replace(/^#{2}\s+(.+)$/gm, "<b>$1</b>")
    .replace(/^#{1}\s+(.+)$/gm, "<b>$1</b>");
}

async function walkDir(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walkDir(fullPath)));
    } else if (extname(entry.name) === ".txt") {
      files.push(fullPath);
    }
  }
  return files;
}

function filePathToId(filePath: string, baseDir: string): string {
  return relative(baseDir, filePath)
    .replace(/\.txt$/, "")
    .split("/")
    .map((s) =>
      s
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-/]/g, ""),
    )
    .join("/");
}

export function txt(options: TxtLoaderOptions): Loader {
  return {
    name: "txt-loader",
    async load({ config, store, parseData, generateDigest, watcher, logger }) {
      const baseDir = join(fileURLToPath(config.root), options.base);
      const files = await walkDir(baseDir);
      const fileToIdMap = new Map<string, string>();

      store.clear();

      async function syncFile(filePath: string) {
        const raw = await readFile(filePath, "utf-8").catch(() => null);
        if (raw === null) return;

        const id = filePathToId(filePath, baseDir);
        const { data: rawData, body } = parseFrontmatter(raw);
        const data = await parseData({ id, data: rawData });
        const digest = generateDigest(raw);

        store.set({
          id,
          data,
          body: renderTxt(body),
          filePath: relative(fileURLToPath(config.root), filePath),
          digest,
        });

        fileToIdMap.set(filePath, id);
      }

      for (const filePath of files) {
        await syncFile(filePath);
      }

      // watch for changes in dev mode
      if (watcher) {
        watcher.add(baseDir);

        watcher.on("change", async (changedPath) => {
          if (!changedPath.startsWith(baseDir) || !changedPath.endsWith(".txt"))
            return;
          logger.info(`Reloading ${relative(baseDir, changedPath)}`);
          await syncFile(changedPath);
        });

        watcher.on("add", async (addedPath) => {
          if (!addedPath.startsWith(baseDir) || !addedPath.endsWith(".txt"))
            return;
          logger.info(`New file ${relative(baseDir, addedPath)}`);
          await syncFile(addedPath);
        });

        watcher.on("unlink", (removedPath) => {
          if (
            !removedPath.startsWith(baseDir) ||
            !removedPath.endsWith(".txt")
          )
            return;
          const id = fileToIdMap.get(removedPath);
          if (id) {
            logger.info(`Removed ${relative(baseDir, removedPath)}`);
            store.delete(id);
            fileToIdMap.delete(removedPath);
          }
        });
      }
    },
  };
}
