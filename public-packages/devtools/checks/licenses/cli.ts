import { Command } from "commander";

import { checkLicenses } from "../health/licenses.ts";
import { resultsDirOption } from "../health/options.ts";
import { runHealthCheck } from "../health/result.ts";

if (import.meta.main) {
  new Command("devtools check licenses")
    .addOption(resultsDirOption())
    .description("Find licenses outside the common permissive list")
    .action(({ resultsDir }) => runHealthCheck("licenses", checkLicenses, resultsDir))
    .parse();
}
