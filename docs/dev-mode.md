# Dev Mode

You are working on the pic-notes app itself.

**The existing code is not authoritative.** It may have bugs and patterns that are no longer desirable. Don't assume something has to stay the way it is because it exists today. Flag problems instead of copying them.

## Purpose

pic-notes is a notes app, primarily for video games. A clone of this repo is made per game and used as a CLI (via `notes`) to tag, describe and search screenshots. This copy is the working copy where the app itself is changed. It is not used for any particular game.

## Setup and Run

- `. ./setup.sh`
  - Switches to the node version in `.nvmrc`, installing it with `nvm` if needed
  - Installs dependencies, unless `package-lock.json` is unchanged and `node_modules` exists
  - Creates the directories and files the app expects (see Layout)
  - Creates the `notes` alias
  - Must be sourced, not run
    - A script that runs in its own shell can't leave the alias or the node version in your shell
    - It uses `return`, which only works when sourced
- Read `README.md` for usage and query syntax

## Layout

- `.dev-mode`: marker file that turns on dev mode (see `CLAUDE.md`). Created by `npm run enable-dev-mode`
- `.github/workflows/`: CI workflow
- `.metadata`: JSON of tags and descriptions per picture (`metaById`, `primaryIndex`, `secondaryIndex`). Created empty by `setup.sh`
- `.notes-config`: per-clone config, read by `MetadataManager`. Created by `setup.sh`
- `backup/`: timestamped copies made by `notes backup`. Created by `setup.sh`
- `docs/`: project documentation
- `freeform/`: for game note clones: custom utilities and other personal supplemental files. Created by `setup.sh` with a `FREEFORM.md`
- `pics/`: the screenshots. Created by `setup.sh`
- `src/`
  - `index.ts`: entry point, builds the managers and runs the command
  - `commands/`
    - `subcommands/`: one `Command` subclass per subcommand
    - `buildCommandsByName.ts`: registers every subcommand
    - `metadataManager.ts`: reads, writes and indexes `.metadata`
    - `picturesManager.ts`: reads `pics/`, renames screenshots to timestamp names at startup, and rejects duplicate ids
    - Other top level files: the `Command` base class, picture ids and timestamps, printing, exit handling
  - `parse-args/`: the CLI argument parser
  - `tag-language/`: parsimmon parsers and AST nodes for modification and search queries. Tests sit next to the parsers
  - `utils/`: shared helpers, one folder per domain
- `tmp/`: scratch space for pictures that commands move or copy. Created by `setup.sh`
- Top level files: `setup.sh` (see Setup and Run), `README.md`, and the package and TypeScript config

## Conventions

- `ts-node` doesn't type check (swc with `transpileOnly`). Run `npm run typecheck` to find type errors
- Reference repos, if you can access them: `rachidlamouri/helldivers-2` and `rachidlamouri/slay-the-spire` on GitHub. Look there for existing utils to copy and established patterns. `helldivers-2` also has a `STANDARDS.md`

## Checks

- `.github/workflows/ci.yml` defines all the checks CI runs
- `npm run precheck` runs the important CI checks locally
