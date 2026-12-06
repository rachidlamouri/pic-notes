#!/usr/bin/env bash
source "${BASH_SOURCE[0]%/*}/bedrock.sh" || { echo "Failed to source bedrock.sh"; exit 125; }
#-------------------------------------------------------------------------------------------#


echo "Verifying that the dependency runner shell script has every test file on disk"


test_files_on_disk=$(find src -name '*.test.ts' | sort) \
  || { echo "Failed: the operation for test_files_on_disk exited with code $?"; exit 3; }

test_files_in_runner=$(grep --only-matching --extended-regexp 'src/[^ ]+\.test\.ts' dependency_runner.sh | sort) \
  || { echo "Failed: the operation for test_files_in_runner exited with code $?"; exit 3; }

echo "Asserting that at least one test file exists on disk"
[[ "$test_files_on_disk" != "" ]] \
  || { echo "Failed: no test files were found on disk"; exit 1; }
echo "Passed"

echo "Asserting that test files on disk and in dependency_runner.sh are the same"
diff <(echo "$test_files_on_disk") <(echo "$test_files_in_runner") \
  || { echo "Failed: diff exited with $?. Test files on disk and in dependency_runner.sh differ"; exit 2; }
echo "Passed"
