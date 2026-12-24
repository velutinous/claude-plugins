# claude-plugins

One marketplace for all of my [Claude Code](https://claude.com/claude-code) plugins. Add it once, then install any plugin by name.

```
/plugin marketplace add velutinous/claude-plugins
/plugin install donegate@velutinous
```

From a shell, the same two steps are `claude plugin marketplace add velutinous/claude-plugins` and `claude plugin install donegate@velutinous`.

Every plugin is plain Node (20 or newer) with zero dependencies, has its own tests and CI, and lives in its own repository. This repository holds only the catalogue.

## Hooks

These act on their own while Claude works. Nothing to remember to run.

| Plugin | What it does | Install |
| --- | --- | --- |
| [donegate](https://github.com/velutinous/donegate) | Claude can't call a task done until your checks pass. When Claude tries to stop, it runs your tests, lint and typecheck, sends failures straight back, and catches skipped or deleted tests. | `/plugin install donegate@velutinous` |
| [testwatch](https://github.com/velutinous/testwatch) | Runs a file's related test right after Claude edits it, and reports a failure back so Claude fixes it immediately. node:test, Vitest, Jest, Mocha and pytest. | `/plugin install testwatch@velutinous` |
| [autoformat](https://github.com/velutinous/autoformat) | Formats each file right after Claude edits it, with the formatter the project already configures: Prettier, Ruff, Black, gofmt, rustfmt or a custom command. | `/plugin install autoformat@velutinous` |
| [secretsentry](https://github.com/velutinous/secretsentry) | Stops Claude from writing an API key, token or private key into a file. Each edit is scanned before it lands and denied if it would leak a secret. | `/plugin install secretsentry@velutinous` |

testwatch and donegate work at different moments: testwatch gives fast feedback on one file after each edit, donegate is the final check on the whole change before Claude may finish. They can be installed together.

## Skills

Claude reaches for these when the task calls for them, and each also has a slash command.

| Plugin | What it does | Install |
| --- | --- | --- |
| [commitcraft](https://github.com/velutinous/commitcraft) | Turns the staged diff into an accurate Conventional Commit message (type, scope, breaking-change flag) and a matching PR description. | `/plugin install commitcraft@velutinous` |
| [changelogger](https://github.com/velutinous/changelogger) | Turns the commits since the last release into a grouped, Keep a Changelog-style section, ready for CHANGELOG.md or release notes. | `/plugin install changelogger@velutinous` |
| [envcheck](https://github.com/velutinous/envcheck) | Finds every environment variable the code reads and compares that to `.env.example`: undocumented ones, stale ones, and a generated example file. | `/plugin install envcheck@velutinous` |
| [licensecheck](https://github.com/velutinous/licensecheck) | Audits dependency licenses against your project's own license and flags redistribution risk, such as GPL or AGPL inside a permissive project. | `/plugin install licensecheck@velutinous` |
| [mdlink](https://github.com/velutinous/mdlink) | Checks Markdown docs for broken relative links, dead `#anchors` and undefined references, with no network calls. | `/plugin install mdlink@velutinous` |
| [deadweight](https://github.com/velutinous/deadweight) | Finds files nothing imports, exports nothing uses, dependencies nothing requires, and imports missing from `package.json`, in a JavaScript or TypeScript project. | `/plugin install deadweight@velutinous` |
| [upgradebench](https://github.com/velutinous/upgradebench) | Measures a Node.js app before and after a dependency upgrade: exact dependency diff, tests, end-to-end flows and timings, with a report you can repeat. | `/plugin install upgradebench@velutinous` |
| [rewindci](https://github.com/velutinous/rewindci) | Rebuilds a failed GitHub Actions job on your machine from its run address and says whether the failure reproduced, before Claude tries to fix it. | `/plugin install rewindci@velutinous` |
| [logsift](https://github.com/velutinous/logsift) | Boils huge log files down to patterns: the top error templates, the bursts and what's new. Comes with its own MCP server, so there is nothing else to add. | `/plugin install logsift@velutinous` |

## Slash commands

A plugin's command is named after the plugin, then the command: `/donegate:donegate`, `/commitcraft:commit`, `/mdlink:mdlink`, `/rewindci:rewind`. Typing the short part after `/` finds it in the menu.

## MCP servers

These are not plugins, so they are not in the marketplace. Each one is added with a single line and needs nothing installed beyond Node. (logsift, above, is the exception: it is a plugin that carries its MCP server with it.)

| Server | What it gives Claude | Add it |
| --- | --- | --- |
| [repomap](https://github.com/velutinous/repomap) | A map of a codebase's symbols, so Claude can navigate without re-reading files. | `claude mcp add repomap -- npx -y github:velutinous/repomap` |
| [findmcp](https://github.com/velutinous/findmcp) | Ranked search, grep and safe file reading, confined to one folder. | `claude mcp add findmcp -- npx -y github:velutinous/findmcp` |
| [recall](https://github.com/velutinous/recall) | A persistent memory kept as plain Markdown files you can read and edit. | `claude mcp add recall -- npx -y github:velutinous/recall` |
| [sitecheck-mcp](https://github.com/velutinous/sitecheck-mcp) | Website security scans and pre-launch build checks. | `claude mcp add sitecheck -- npx -y github:velutinous/sitecheck-mcp` |
| [datapeek](https://github.com/velutinous/datapeek) | Queries over local CSV, JSON and JSONL files. | See its README |

## Status line

[ctxline](https://github.com/velutinous/ctxline) is a status line for Claude Code, not a plugin: context left, session cost, rate-limit pace, prompt-cache countdown and git state in one line. Install it with `npm install -g github:velutinous/ctxline`, then `ctxline setup --write`.

## Updating and removing

```
/plugin marketplace update velutinous
/plugin uninstall donegate@velutinous
```

From a shell: `claude plugin marketplace update velutinous`, then `claude plugin update donegate@velutinous`. A plugin's version lives in its own `plugin.json`; Claude Code replaces the installed copy when that version changes.

## If you installed a plugin before this marketplace existed

Each plugin repository used to carry its own marketplace file, and several of them used the same marketplace name. Claude Code keeps one marketplace per name, so adding a second plugin that way could point the name at a different repository and stop the first plugin from loading (`Plugin … not found in marketplace velutinous`). The plugins now ship without a marketplace file and this repository is the one place they are listed.

To move over, remove the old marketplace and add this one. Removing a marketplace also uninstalls the plugins that came from it, so install them again afterwards.

```
claude plugin marketplace remove velutinous
claude plugin marketplace add velutinous/claude-plugins
claude plugin install donegate@velutinous
```

## What is checked

On every push, and once a week, CI in this repository:

1. runs the catalogue tests (`node --test`): unique names, every entry points at its own repository, every plugin is in this README and nothing else is;
2. confirms that every listed repository exists and that its `plugin.json` carries the same name (`node scripts/check-remote.mjs`);
3. runs `claude plugin validate` on the marketplace;
4. installs every plugin with the real Claude Code CLI and fails if any of them does not load.

What that does not cover is behaviour inside a live Claude session. Each plugin's own README says what has been verified for that plugin and what has not.

## Layout

```
.claude-plugin/marketplace.json   the catalogue
lib/catalogue.mjs                 the rules the catalogue keeps
scripts/check-remote.mjs          checks every listed repository over the network
scripts/install-all.mjs           installs every plugin into a throwaway config
test/                             catalogue tests
```

## License

MIT. Each plugin carries its own license file.
