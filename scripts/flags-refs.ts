import { readFile } from "node:fs/promises";
import path from "node:path";

import {
  collectRepositoryFiles,
  formatRelativePath,
  getAliasVariants,
  getArgValue,
  loadRegistry
} from "./flag-script-utils";

interface Match {
  lineNumber: number;
  line: string;
  matchedVariants: string[];
}

async function main(): Promise<void> {
  const flag = getArgValue("--flag");

  if (!flag) {
    console.error("Usage: pnpm flags:refs --flag <flagKey>");
    process.exit(1);
  }

  const registry = await loadRegistry();
  const selectedFlag = registry.find((entry) => entry.key === flag);

  if (!selectedFlag) {
    console.error(`Unknown flag: ${flag}`);
    process.exit(1);
  }

  const variants = getAliasVariants(flag, registry);
  const files = await collectRepositoryFiles(process.cwd());
  const groupedMatches = new Map<string, Match[]>();

  for (const filePath of files) {
    const content = await readFile(filePath, "utf8");
    const lines = content.split("\n");
    const fileMatches: Match[] = [];

    lines.forEach((line, index) => {
      const matchedVariants = variants.filter((variant) => line.includes(variant));

      if (matchedVariants.length > 0) {
        fileMatches.push({
          lineNumber: index + 1,
          line: line.trim(),
          matchedVariants
        });
      }
    });

    if (fileMatches.length > 0) {
      groupedMatches.set(formatRelativePath(filePath), fileMatches);
    }
  }

  console.log(`References for ${flag}`);
  console.log(`Variants searched: ${variants.join(", ")}`);

  if (groupedMatches.size === 0) {
    console.log("");
    console.log("No references found.");
    return;
  }

  for (const filePath of [...groupedMatches.keys()].sort((left, right) => left.localeCompare(right))) {
    const matches = groupedMatches.get(filePath) ?? [];

    console.log("");
    console.log(filePath);

    for (const match of matches) {
      const variantLabel =
        match.matchedVariants.length === 1
          ? match.matchedVariants[0]
          : match.matchedVariants.join(", ");

      console.log(`  ${match.lineNumber}: [${variantLabel}] ${match.line}`);
    }
  }
}

void main();
