---
"@mystudio/devtools": minor
---

Add `devtools check security-scan` for local checks of credentials, npm publishing settings and GitHub workflow permissions. Limit checks by path or Git changes, emit a redacted JSON report, or opt into a repository dependency audit.

Use `--extended` for Gitleaks, Biome, zizmor and npm pack checks. Add OSV-Scanner with `--osv-offline` or `--osv`. Each repository can define file, dependency and publishing rules in `repo-cli.json`.
