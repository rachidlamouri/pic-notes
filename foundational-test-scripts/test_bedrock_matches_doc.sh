#!/usr/bin/env bash
source "${BASH_SOURCE[0]%/*}/bedrock.sh" || { echo "Failed to source bedrock.sh"; exit 125; }
#-------------------------------------------------------------------------------------------#


echo "Verifying that bedrock.sh matches the bedrock script in the foundational test script doc"


doc_text=$(cat docs/foundational_test_script.md) \
  || { echo "Failed: the operation for doc_text exited with code $?"; exit 3; }

bedrock_text=$(cat foundational-test-scripts/bedrock.sh) \
  || { echo "Failed: the operation for bedrock_text exited with code $?"; exit 3; }

echo "Asserting that the doc contains the exact text of bedrock.sh"
[[ "$doc_text" == *"$bedrock_text"* ]] \
  || { echo "Failed: the doc does not contain the exact text of bedrock.sh"; exit 1; }
echo "Passed"
