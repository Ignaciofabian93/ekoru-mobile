import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES } from "@/constants/settings";

// A missing file, key or placeholder would show up on screen as a raw key or `{{name}}`.

const ROOT = join(__dirname, "..");
const SOURCE_DIRS = ["components", "features", "i18n"];

function findLocaleDirs(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (!entry.isDirectory()) return [];
    const path = join(dir, entry.name);
    return entry.name === "locales" ? [path] : findLocaleDirs(path);
  });
}

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

/** Leaf paths of a dictionary, each with the `{{placeholders}}` its text uses. */
function flatten(value: Json, prefix = ""): Record<string, string[]> {
  if (value && typeof value === "object") {
    return Object.assign(
      {},
      ...Object.entries(value).map(([key, item]) => flatten(item, prefix ? `${prefix}.${key}` : key)),
    );
  }
  const placeholders = [...String(value).matchAll(/\{\{\s*(\w+)\s*\}\}/g)].map((match) => match[1]);
  return { [prefix]: placeholders.sort() };
}

const load = (dir: string, locale: string) =>
  flatten(JSON.parse(readFileSync(join(dir, `${locale}.json`), "utf8")) as Json);

const dirs = SOURCE_DIRS.flatMap((source) => findLocaleDirs(join(ROOT, source)));

it("finds the translation folders", () => {
  expect(dirs.length).toBeGreaterThan(20);
});

describe.each(dirs.map((dir) => [relative(ROOT, dir).replace(/\\/g, "/"), dir]))("%s", (_name, dir) => {
  it("has exactly one file per supported locale", () => {
    const files = readdirSync(dir).map((file) => file.replace(/\.json$/, ""));
    expect(files.sort()).toEqual([...SUPPORTED_LANGUAGES].sort());
  });

  it.each(SUPPORTED_LANGUAGES.filter((locale) => locale !== DEFAULT_LANGUAGE))(
    "%s has the same keys and placeholders as the default locale",
    (locale) => {
      expect(load(dir, locale)).toEqual(load(dir, DEFAULT_LANGUAGE));
    },
  );
});
