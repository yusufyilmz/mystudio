import { Command } from "commander";

import { run } from "../shared/cli/run.ts";
import { repoRoot } from "../shared/repository/repository.ts";
import { auditCommand } from "./security/audit.ts";

new Command("devtools check security")
  .description("Audit dependencies for high and critical vulnerabilities")
  .option("--prod", "Audit production dependencies only")
  .action(({ prod }) => {
    process.exitCode = run(...auditCommand(repoRoot, prod));
  })
  .parse();
