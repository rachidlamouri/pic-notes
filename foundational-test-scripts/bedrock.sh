#!/usr/bin/env bash
set -euo pipefail

script_directory=$(dirname "$(realpath "${BASH_SOURCE[0]}")")

repo_root=$(git -C "$script_directory" rev-parse --show-toplevel) \
  || { echo "Failed to locate git repository"; exit 124; }

[[ "$script_directory" == "$repo_root/foundational-test-scripts" ]] \
  || { echo "Failed to locate foundational test scripts"; exit 123; }

cd "$repo_root"
