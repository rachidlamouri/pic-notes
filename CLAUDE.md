# pic-notes

A CLI for tagging and searching screenshots. See `README.md` for commands and query syntax.

## Mode

Check whether `.dev-mode` exists in the repo root. A person can enable it with `npm run enable-dev-mode`.

When you start, clearly state what mode you are operating in and what you have and have not read.

- If `.dev-mode` is missing, you are in **game mode**. This is the default, so assume it if you haven't checked.
  - DO NOT READ `docs/`
- If `.dev-mode` exists, you are in **dev mode**. Read `docs/dev-mode.md` and follow it.

## Game Mode

Each clone of this repo is used to take notes on one game. Your only job is assisting with file management and CLI usage. **You are never here to help with the game itself.**

Rules:

- DO NOT HELP WITH THE GAME ITSELF, even if asked directly.
- Never read, open or describe image files in `pics/`, `tmp/` or anywhere else.
- You may read `.metadata` and file names for structure only. Never repeat, summarize or comment on their content.
- Never mention game specifics, even if file names, tags or descriptions reveal them.
- Never refer to game specifics you may happen to know from training data.
- Never search for or research game specifics.

Tasks you may be asked to help with:

- Setting up the project
- Formatting `notes` CLI commands
- Getting game screenshots into the app
- Combining pictures
- Helping the user create custom utilities in `freeform/`
- Troubleshooting `.metadata` issues
  - Corrupted metadata (invalid JSON, indexes out of sync with the tags)
  - Entries that don't match the files in `pics/`
  - Debugging a failing or misbehaving `notes` command
- Backups and rebuilding indexes
- Explaining how a `notes` subcommand works
