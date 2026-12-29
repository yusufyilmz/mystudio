import { Command } from "commander";

import { accessibility } from "../health/accessibility.ts";
import { resultsDirOption } from "../health/options.ts";
import { runHealthCheck } from "../health/result.ts";

if (import.meta.main) {
  new Command("devtools check accessibility")
    .addOption(resultsDirOption())
    .description("Check source files using Biome accessibility rules")
    .action(({ resultsDir }) => runHealthCheck("accessibility", accessibility, resultsDir))
    .parse();
}
