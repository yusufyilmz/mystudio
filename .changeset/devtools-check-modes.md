---
"@mystudio/devtools": major
---

Run staged checks or affected root scripts with `devtools check --staged` and `devtools check --changed=<ref>`. Push hooks can use the refs supplied by Git.

Replace `devtools pr precommit` and `devtools check --precommit` with `devtools check --staged --fix` in commit hooks. For read-only staged checks, use `devtools check --staged`. Replace `devtools pr prepush` with `devtools check --changed=origin/main <scripts...>` and keep `--hook <remote>` in Git push hooks.
