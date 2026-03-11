import { getAliasVariants, getArgValue, inferFlagType, loadRegistry } from "./flag-script-utils";

async function main(): Promise<void> {
  const flag = getArgValue("--flag");
  const permanent = getArgValue("--permanent");

  if (!flag || !permanent) {
    console.error("Usage: pnpm flags:remove --flag <flagKey> --permanent true|false");
    process.exit(1);
  }

  if (permanent !== "true" && permanent !== "false") {
    console.error(`Invalid value for --permanent: ${permanent}`);
    process.exit(1);
  }

  const registry = await loadRegistry();
  const selectedFlag = registry.find((entry) => entry.key === flag);

  if (!selectedFlag) {
    console.error(`Unknown flag: ${flag}`);
    process.exit(1);
  }

  const aliases = getAliasVariants(flag, registry).filter((variant) => variant !== flag);

  console.log("Feature flag removal placeholder");
  console.log("");
  console.log(`flag: ${selectedFlag.key}`);
  console.log(`owner: ${selectedFlag.owner}`);
  console.log(`status: ${selectedFlag.status}`);
  console.log(`type: ${inferFlagType(selectedFlag)}`);
  console.log(`permanent: ${permanent}`);

  if (aliases.length > 0) {
    console.log(`aliases: ${aliases.join(", ")}`);
  }

  console.log("");
  console.log("Planned steps:");
  console.log("  1. Validate registry metadata and cleanup intent.");
  console.log("  2. Scan repository references for the selected flag and known variants.");
  console.log("  3. Prepare a reviewable patch for code, tests, docs, and config.");
  console.log("");
  console.log("No files were changed. This script is a scaffold for future automation.");
}

void main();
