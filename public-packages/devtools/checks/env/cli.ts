import { Command } from "commander";

import { checkEnvironment } from "../health/environment.ts";
import { resultsDirOption } from "../health/options.ts";
import { runHealthCheck } from "../health/result.ts";

if (import.meta.main) {
  new Command("devtools check env")
    .addOption(resultsDirOption())
    .description("Compare environment schema keys with examples and public bindings")
    .action(({ resultsDir }) => runHealthCheck("env", checkEnvironment, resultsDir))
    .parse();
}
