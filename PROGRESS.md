# Progress

## Current objective

Keep one working marketplace for every Claude Code plugin under `velutinous`, so that the install lines in each plugin's README are true and installing a second plugin never breaks the first.

## Completed work

- 2026-12-07: catalogue created with nine plugins (donegate, testwatch, autoformat, secretsentry, commitcraft, changelogger, envcheck, licensecheck, mdlink), each as a `github` source pointing at its own repository.
- 2026-12-07: catalogue rules and tests (`lib/catalogue.mjs`, `test/`), a network check that every listed repository resolves (`scripts/check-remote.mjs`), and an install check that drives the real Claude Code CLI (`scripts/install-all.mjs`).
- 2026-12-07: CI runs all of the above on every push and weekly.
- 2026-12-24: four plugins added (deadweight, upgradebench, rewindci, logsift), making thirteen. logsift is the first plugin that carries an MCP server (`.mcp.json` at its root). ctxline is linked from the README as a status line, not a plugin.

## Important decisions

| Decision | Reason |
| --- | --- |
| One central marketplace named `velutinous`, instead of a marketplace file in every plugin repository | Claude Code keeps one marketplace per name. Six plugin repositories each declared a marketplace named `velutinous`; adding a second one re-pointed the name and the first plugin stopped loading (`Plugin donegate not found in marketplace velutinous`, reproduced with Claude Code 2.1.337). Two others used different marketplace names than their READMEs told people to type. |
| Entries carry no `version` | Claude Code takes the version from the plugin's own `plugin.json` first. A second copy here would be ignored and go stale. |
| Entries track each plugin's default branch, with no pinned `ref` or `sha` | The plugins are small and released from `main`; a version bump in `plugin.json` is what ships an update. Pinning would add a second place to edit on every release. |
| Entries repeat `description`, `homepage`, `license` and `keywords` | Before install, Claude Code can only show what the entry itself says for a plugin fetched from another repository. |
| CI installs every plugin with the real CLI | `claude plugin validate` only reads this repository. A wrong `repo`, a broken manifest or a plugin that fails to load only shows up at install. |
| MCP servers are listed in the README but not in the catalogue | They are added with `claude mcp add`, not installed as plugins. Wrapping each one in a plugin is on the backlog, not done. |

## Test results

2026-12-07, Claude Code 2.1.337, Node 22:

- `node --test`: 11 of 11 pass.
- `node scripts/check-remote.mjs`: all 9 plugins resolve.
- `claude plugin validate .`: passes with no warnings.
- `node scripts/install-all.mjs`: all 9 plugins install and load.

Not verified here: behaviour of each plugin inside a live Claude session. See each plugin's README.

## Remaining blockers

None.

## Backlog

- Package the MCP servers (repomap, findmcp, recall, sitecheck-mcp, datapeek) as plugins so they install from here too.
- Add new plugins as they are published (ctxline, logsift, deadweight are in progress).

## Next concrete action

Add the next published plugin to `.claude-plugin/marketplace.json` and to the README table, then run `node --test` and `node scripts/install-all.mjs`.
