import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const REGISTRY_PATH = path.resolve(process.cwd(), "packages/feature-flags/registry/flags.json");
const IGNORED_DIRECTORIES = new Set([".git", ".next", "coverage", "dist", "node_modules"]);
const SEARCHABLE_EXTENSIONS = new Set([
  ".css",
  ".js",
  ".json",
  ".jsx",
  ".md",
  ".mjs",
  ".ts",
  ".tsx",
  ".yaml",
  ".yml"
]);

export interface RegistryFlag {
  key: string;
  owner: string;
  status: string;
  description: string;
  tags: string[];
  type?: string;
  permanentValue?: boolean | string | number | null;
}

const aliasGroups = [
  ["new_checkout", "new-checkout"],
  ["search_reranker_v1", "SEARCH_RERANKER_V1"],
  ["legacy_referrals_flow", "referrals.revamp"]
] as const;

export async function loadRegistry(): Promise<RegistryFlag[]> {
  const registryContents = await readFile(REGISTRY_PATH, "utf8");
  return JSON.parse(registryContents) as RegistryFlag[];
}

export function getArgValue(name: string): string | undefined {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

export function inferFlagType(flag: RegistryFlag): string {
  if (flag.type) {
    return flag.type;
  }

  if (flag.status === "alias_variant") {
    return "alias";
  }

  if (flag.tags.includes("ops") || flag.tags.includes("safety") || flag.tags.includes("shadow")) {
    return "operational";
  }

  if (flag.tags.includes("experiment") || flag.tags.includes("rollout")) {
    return "experiment";
  }

  return "release";
}

export function getAliasVariants(flagKey: string, registryFlags: RegistryFlag[]): string[] {
  const group = aliasGroups.find((aliases) => aliases.includes(flagKey));
  const registryKeys = new Set(registryFlags.map((flag) => flag.key));
  const variants = new Set<string>([flagKey]);

  if (group) {
    for (const alias of group) {
      variants.add(alias);
    }
  }

  for (const registryFlag of registryFlags) {
    if (registryFlag.key === flagKey) {
      continue;
    }

    if (registryFlag.key.toLowerCase() === flagKey.toLowerCase()) {
      variants.add(registryFlag.key);
    }
  }

  if (flagKey === "search_reranker_v1" || flagKey === "SEARCH_RERANKER_V1") {
    variants.add("process.env.SEARCH_RERANKER_V1");
  }

  return [...variants].filter((variant) => registryKeys.has(variant) || variant.startsWith("process.env.")).sort();
}

export function formatRelativePath(filePath: string): string {
  return path.relative(process.cwd(), filePath);
}

export async function collectRepositoryFiles(rootDirectory: string): Promise<string[]> {
  const results: string[] = [];

  async function walk(directory: string): Promise<void> {
    const entries = await readdir(directory, { withFileTypes: true });
    entries.sort((left, right) => left.name.localeCompare(right.name));

    for (const entry of entries) {
      const entryPath = path.join(directory, entry.name);

      if (entry.isDirectory()) {
        if (!IGNORED_DIRECTORIES.has(entry.name)) {
          await walk(entryPath);
        }
        continue;
      }

      if (SEARCHABLE_EXTENSIONS.has(path.extname(entry.name))) {
        results.push(entryPath);
      }
    }
  }

  await walk(rootDirectory);
  return results;
}
