import { inferFlagType, loadRegistry } from "./flag-script-utils";

async function main(): Promise<void> {
  const flags = await loadRegistry();

  console.log(`Flags in registry: ${flags.length}`);

  for (const flag of flags) {
    console.log("");
    console.log(flag.key);
    console.log(`  owner: ${flag.owner}`);
    console.log(`  status: ${flag.status}`);
    console.log(`  type: ${inferFlagType(flag)}`);

    if ("permanentValue" in flag) {
      console.log(`  permanentValue: ${String(flag.permanentValue)}`);
    }
  }
}

void main();
