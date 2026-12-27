# Cold Clone companions • 0.1.0

Four independent Claude Code plugins for Node projects. Cold Clone itself is separate. Try the checks with Node 20+ and no dependencies, from this extracted folder.

    node test.cjs
    cd demo
    node ../scriptcheck/check.cjs
    node ../envcheck/check.cjs
    node ../linksweep/check.cjs
    node ../onboardscore/check.cjs

Expect a missing dev script, undocumented APP_URL, missing guide.md and 4/6. The tests repeat on a repaired temporary copy. Run from your project root with the absolute path to each checker. Keep this bundle outside your project and retain plugin folder names.

## Claude Code

In Claude Code replace the example path with the absolute path to the extracted folder containing .claude-plugin/marketplace.json.

    /plugin marketplace add /absolute/path/to/suite
    /plugin install envcheck@cold-clone-companions
    /plugin install linksweep@cold-clone-companions
    /plugin install scriptcheck@cold-clone-companions
    /plugin install onboardscore@cold-clone-companions

Restart Claude Code and run the desired command from a project root.

* /envcheck:check compares literal process.env.KEY and import.meta.env.KEY in JS/TS with root .env.example. Ignores common runtime keys. Optional keys and comments can trigger findings.
* /linksweep:check checks simple inline relative Markdown paths, including images. Skips external URLs, anchor validation and symlink traversal.
* /scriptcheck:check compares explicit npm, yarn, pnpm and bun run commands in README.md with root package.json. Workspace commands may be flagged.
* /onboardscore:check gives one point each for README presence, prerequisites, installation, configuration, running and verification. Keywords cannot establish correctness.

The scripts read locally without running project code. They skip files over 1 MB and common dependency/build directories. Findings are advisory and exit successfully. Claude Code may send tool output to its model. Use the Node commands for offline checks. Use Cold Clone separately for a real install on a trusted repository.
