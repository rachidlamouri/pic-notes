# Foundational Test Script

A foundational test script is a shell script that makes assertions without needing a test against itself. Its claims are verified by reviewing it against this document. It is composed of three sections, with the latter two sections containing blocks, which in turn are made of statements. A section defines constraints on its blocks, and blocks define constraints on their statements.

## Prerequisites

### Placement

All foundational test scripts must live in `foundational-test-scripts` at the top level of the project.

### Bedrock Script

All foundational test scripts depend on a static `bedrock.sh` script. The bedrock script is not a foundational
test script, and so is not limited to the foundational test script rule. It too must live in `foundational-test-scripts`.

The bedrock script is governed by one rule: Its contents must be the exact text shown below

```bash
#!/usr/bin/env bash
set -euo pipefail

script_directory=$(dirname "$(realpath "${BASH_SOURCE[0]}")")

repo_root=$(git -C "$script_directory" rev-parse --show-toplevel) \
  || { echo "Failed to locate git repository"; exit 124; }

[[ "$script_directory" == "$repo_root/foundational-test-scripts" ]] \
  || { echo "Failed to locate foundational test scripts"; exit 123; }

cd "$repo_root"
```

### Environment

This project requires Ubuntu and bash, so bash-only features and GNU tools are allowed. For consistency, scripts should defer to the kernel when picking the shell. That means making the script executable, starting it with the literal shebang `#!/usr/bin/env bash`, and running it with `./script_name.sh` instead of `bash script_name.sh`.

## File Names

A foundational test script's file name is `snake_case`, starts with `test_`, and ends in `.sh`. The name describes the concept the script verifies.

- Good
  - `test_notes_and_backups_parity.sh`
  - `test_scripts_have_frontmatter.sh`
- Bad
  - `testNotesAndBackupsParity.sh`: not snake_case
  - `notes_and_backups_parity.sh`: no `test_` prefix

## File Structure

A foundational test script is composed of a script frontmatter, a script header, and a script body, in that order. The frontmatter, header, and body are delimited by two consecutive blank lines, and the body blocks are delimited by one blank line.

### Script Frontmatter

The script frontmatter is this literal:

```bash
#!/usr/bin/env bash
source "${BASH_SOURCE[0]%/*}/bedrock.sh" || { echo "Failed to source bedrock.sh"; exit 125; }
#-------------------------------------------------------------------------------------------#
```

It satisfies the shebang requirement, provides a consistent solution for sourcing `bedrock.sh`, and
contains a visual delimiter for the part of the test script that readers will care about.

### Script Header

The script header consists of a single title block which in turn consists of a single title statement.

### Script Body

The script body is a sequence of body blocks: assertion blocks and operation blocks. It must contain at least 1 assertion block, and can contain at most 10 body blocks.

## Statements

A statement is one logical command that may consist of one or more lines. Blocks define which statements they contain.

### Log Statement

A log statement is a single line containing `echo` followed by a string.

```bash
echo "Passed"
```

### Guarded Statement

A guarded statement consists of two substatements, a `subject` and a `guard` separated by the OR list operator (`||`). Its exact format must be: `subject`, a space, an escaped line feed (`\`), two spaces, `||`, a space, and `guard`.

```bash
text_files=$(find notes -name '*.txt') \
  || { echo "Failed to find text files"; exit 1; }
```

#### Subject

The subject is a substatement that can have a non-zero exit code, such as a variable assignment, a conditional statement (`[[ ... ]]`), or a command call. A subject contains at most one pipe to keep its cognitive complexity low.

```bash
# good
text_files=$(find notes -name '*.txt')

# good
text_files=$(find notes -name '*.txt' | sort)

# good
[[ "$text_files" != "" ]]

# good
diff expected.txt actual.txt

# bad: two pipes
text_files=$(find notes -name '*.txt' | grep --invert-match draft | sort)
```

#### Guard

A guard is a substatement with an `echo` and a normalized non-zero `exit`. Since it only runs when the subject has a non-zero exit code, it serves as a controlled exit. A guard is the only place `exit` may appear. The guarded statement's block dictates the exit code and the exact `echo` format.

```bash
# good
{ echo "Failed to find notes"; exit 1; }

# bad: no echo
{ exit 1; }

# bad: no exit
{ echo "Failed to find notes"; }

# bad: exit code of 0
{ echo "Failed to find notes"; exit 0; }
```

## Blocks

A block is a group of contiguous statements. Each kind of block defines which statements it contains, along with the exit code and `echo` format of its guards. There are three kinds: the title block, the operation block, and the assertion block.

### Title Block

A title block consists of a single log statement, the title statement, that describes what the script verifies. The title statement starts with "Verifying that" and is a fleshed-out version of the script's file name.

For a script named `test_notes_and_backups_parity.sh`:

```bash
# good
echo "Verifying that every note has a backup"

# bad: weak statement, too vague to say what is verified
echo "Verifying that everything works"

# bad: does not start with "Verifying that"
echo "Notes and backups"

# bad: two statements
echo "Verifying that every note has a backup"
echo "Starting"
```

### Operation Block

An operation block consists of a single guarded statement whose subject is an operation with its result assigned to a variable. Its guard's `echo` has the form `Failed: the operation for <variable> exited with code $?`, and it exits with code `3`.

```bash
# good
text_files=$(find notes -name '*.txt') \
  || { echo "Failed: the operation for text_files exited with code $?"; exit 3; }

# bad: subject does not assign its result to a variable
sort notes.txt \
  || { echo "Failed: the operation for sort exited with code $?"; exit 3; }

# bad: wrong exit code
text_files=$(find notes -name '*.txt') \
  || { echo "Failed: the operation for text_files exited with code $?"; exit 1; }

# bad: echo does not follow the format
text_files=$(find notes -name '*.txt') \
  || { echo "Could not find notes"; exit 3; }
```

### Assertion Block

An assertion block consists of three statements, in this order: a preclaim, a claim, and a pass. The preclaim is a log statement of the form `echo "Asserting that ..."`, which states what the claim asserts. The claim is a guarded statement whose subject decides whether the assertion holds. The pass is the literal log statement `echo "Passed"`.

```bash
# good
echo "Asserting that the notes folder has text files"
[[ "$text_files" != "" ]] \
  || { echo "Failed: no text files were found in the notes folder"; exit 1; }
echo "Passed"
```

#### Conditional Claim

A conditional claim is a claim whose subject is a conditional statement (`[[ ... ]]`). Its guard's `echo` has the form `Failed: <inverse of the preclaim>`, and it exits with code 1.

```bash
# good
echo "Asserting that the notes folder has text files"
[[ "$text_files" != "" ]] \
  || { echo "Failed: no text files were found in the notes folder"; exit 1; }
echo "Passed"

# bad: echo is not the inverse of the preclaim
echo "Asserting that the notes folder has text files"
[[ "$text_files" != "" ]] \
  || { echo "Failed: assertion failed"; exit 1; }
echo "Passed"

# bad: wrong exit code
echo "Asserting that the notes folder has text files"
[[ "$text_files" != "" ]] \
  || { echo "Failed: no text files were found in the notes folder"; exit 2; }
echo "Passed"
```

#### Deferred Claim

A deferred claim is a claim whose subject is a command call, so the command's exit code decides whether the assertion holds. Its guard's `echo` has the form `Failed: <command> exited with $?. <inverse of the preclaim>`, and it exits with code 2.

```bash
# good
echo "Asserting that expected.txt and actual.txt are the same"
diff expected.txt actual.txt \
  || { echo "Failed: diff exited with $?. expected.txt and actual.txt differ"; exit 2; }
echo "Passed"

# bad: echo does not report the command's exit code
echo "Asserting that expected.txt and actual.txt are the same"
diff expected.txt actual.txt \
  || { echo "Failed: expected.txt and actual.txt differ"; exit 2; }
echo "Passed"

# bad: wrong exit code
echo "Asserting that expected.txt and actual.txt are the same"
diff expected.txt actual.txt \
  || { echo "Failed: diff exited with $?. expected.txt and actual.txt differ"; exit 1; }
echo "Passed"
```

## Commands

A foundational test script may only call commands recorded in the allowlist. The allowlist also governs the flags a command may use, and where the command
itself may be used. The deny list names commands that are never allowed. The allowlist can be expanded by recording a new command along with its allowed flags. The script frontmatter is exempt from the allowlist, because it is a literal.

### Allowlist

Each entry records a command, the flags it may use, and where it may appear. Operands are unrestricted unless the notes say otherwise.

- `cat`
  - Allowed flags: none
  - Allowed in: any block
- `find`
  - Allowed flags: `-name`
  - Allowed in: any block
- `grep`
  - Allowed flags: `--only-matching`, `--extended-regexp`
  - Allowed in: any block
- `sort`
  - Allowed flags: none
  - Allowed in: any block
- `diff`
  - Allowed flags: none
  - Allowed in: any block
  - Notes: operands may be process substitutions (`<(...)`)

### Deny List

Each entry is a command that is never allowed, followed by the reason.

- `set`: `bedrock.sh` turns on strict mode, and a script that calls `set` could turn it off again.
