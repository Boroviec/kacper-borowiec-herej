#!/bin/sh
set -u
LC_ALL=C
export LC_ALL

root=$(CDPATH= cd -- "$(dirname -- "$0")/../.." && pwd) || exit 1
tmp=$(mktemp -d "${TMPDIR:-/tmp}/harness-test.XXXXXX") || exit 1
trap 'rm -rf "$tmp"' EXIT HUP INT TERM

mkdir "$tmp/base" || exit 1
cp "$root/AGENTS.md" "$root/CLAUDE.md" "$root/README.md" "$root/HARNESS-README.md" "$tmp/base/" || exit 1
cp -R "$root/.github" "$root/harness" "$tmp/base/" || exit 1

count=0
fixture() {
    count=$((count + 1))
    dir="$tmp/case-$count"
    cp -R "$tmp/base" "$dir" || exit 1
}

expect_failure() {
    expected=$1
    if sh "$dir/harness/verify.sh" --check-only > "$tmp/output" 2>&1; then
        printf 'FAIL: case %s unexpectedly passed: %s\n' "$count" "$expected" >&2
        exit 1
    fi
    if ! grep -Fq "$expected" "$tmp/output"; then
        printf 'FAIL: case %s did not report: %s\n' "$count" "$expected" >&2
        cat "$tmp/output" >&2
        exit 1
    fi
}

fixture
if ! sh "$dir/harness/verify.sh" --check-only > "$tmp/output" 2>&1; then
    printf 'FAIL: valid harness rejected\n' >&2
    cat "$tmp/output" >&2
    exit 1
fi

fixture
rm "$dir/harness/WORKFLOW.md"
expect_failure 'required file missing, unreadable, or empty: harness/WORKFLOW.md'

fixture
: > "$dir/AGENTS.md"
expect_failure 'required file missing, unreadable, or empty: AGENTS.md'

fixture
rm "$dir/CLAUDE.md"
expect_failure 'required file missing, unreadable, or empty: CLAUDE.md'

fixture
printf '@missing.md\n' > "$dir/CLAUDE.md"
expect_failure 'CLAUDE.md must import @AGENTS.md'

fixture
rm "$dir/.github/copilot-instructions.md"
expect_failure 'required file missing, unreadable, or empty: .github/copilot-instructions.md'

fixture
printf 'Read and follow AGENTS.md.\n' > "$dir/.github/copilot-instructions.md"
expect_failure '.github/copilot-instructions.md must reference harness/WORKFLOW.md'

fixture
printf 'AGENTS.md and harness/WORKFLOW.md\n' > "$dir/.github/copilot-instructions.md"
expect_failure '.github/copilot-instructions.md must instruct agents to read and follow the harness'

fixture
printf 'steps:\n  # - run: sh harness/verify.sh\n  - run: echo skipped\n' > "$dir/.github/workflows/harness.yml"
expect_failure '.github/workflows/harness.yml must contain a run step for sh harness/verify.sh'

for role in architect design implementation integration orchestrator product qa review; do
    fixture
    rm "$dir/harness/roles/$role.md"
    expect_failure "required file missing, unreadable, or empty: harness/roles/$role.md"
done

fixture
printf '# Not a role\nFollow AGENTS.md and harness/WORKFLOW.md.\n' > "$dir/harness/roles/qa.md"
expect_failure 'harness/roles/qa.md must have its role heading'

fixture
printf '# Qa role\nFollow AGENTS.md and harness/WORKFLOW.md.\n' > "$dir/harness/roles/qa.md"
expect_failure 'harness/roles/qa.md must describe the role'

fixture
printf '# Qa role\nVerify the result.\n' > "$dir/harness/roles/qa.md"
expect_failure 'harness/roles/qa.md must reference AGENTS.md'

fixture
printf '\nSee missing-document.md.\n' >> "$dir/HARNESS-README.md"
expect_failure 'missing reference: missing-document.md'

fixture
printf '\nSee harness/missing-directory/.\n' >> "$dir/HARNESS-README.md"
expect_failure 'missing reference: harness/missing-directory/'

fixture
printf '\nSee https://example.com/guide.md and harness/missing.sh.\n' >> "$dir/HARNESS-README.md"
expect_failure 'missing reference: harness/missing.sh'
if grep -Fq 'missing reference: example.com/guide.md' "$tmp/output"; then
    printf 'FAIL: external URL was treated as a local reference\n' >&2
    exit 1
fi

fixture
printf '\n[Broken](missing-document.txt "title")\n' >> "$dir/harness/WORKFLOW.md"
expect_failure 'harness/WORKFLOW.md:'
grep -Fq 'missing reference: missing-document.txt' "$tmp/output" || exit 1

fixture
printf '\n[details]: missing-document.txt\n' >> "$dir/harness/WORKFLOW.md"
expect_failure 'missing reference: missing-document.txt'

fixture
printf '\n[Relative](roles/qa.md#section)\n[External](https://example.com/doc.md)\nBare https://example.com/guide.md and https://example.com/harness/missing.sh\nExisting harness/verify.sh.\n' >> "$dir/harness/WORKFLOW.md"
if ! sh "$dir/harness/verify.sh" --check-only > "$tmp/output" 2>&1; then
    printf 'FAIL: valid relative or external link rejected\n' >&2
    cat "$tmp/output" >&2
    exit 1
fi

printf 'Harness regression tests passed (%s cases).\n' "$count"
