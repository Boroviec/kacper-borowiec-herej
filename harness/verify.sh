#!/bin/sh
set -u
LC_ALL=C
export LC_ALL

root=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd) || exit 1
cd "$root" || exit 1

case ${1-} in
    '') run_tests=yes ;;
    --check-only) run_tests=no ;;
    *) printf 'Usage: sh harness/verify.sh [--check-only]\n' >&2; exit 2 ;;
esac
if [ "$#" -gt 1 ]; then
    printf 'Usage: sh harness/verify.sh [--check-only]\n' >&2
    exit 2
fi

failed=0
for file in \
    AGENTS.md CLAUDE.md README.md HARNESS-README.md \
    .github/copilot-instructions.md .github/workflows/harness.yml \
    harness/WORKFLOW.md harness/verify.sh harness/tests/verify-test.sh \
    harness/roles/architect.md harness/roles/design.md \
    harness/roles/implementation.md harness/roles/integration.md \
    harness/roles/orchestrator.md harness/roles/product.md \
    harness/roles/qa.md harness/roles/review.md
do
    if [ ! -f "$file" ] || [ ! -r "$file" ] || [ ! -s "$file" ]; then
        printf 'FAIL: required file missing, unreadable, or empty: %s\n' "$file" >&2
        failed=1
    fi
done

if [ -s CLAUDE.md ] && ! grep -Fxq '@AGENTS.md' CLAUDE.md; then
    printf 'FAIL: CLAUDE.md must import @AGENTS.md\n' >&2
    failed=1
fi
if [ -s .github/workflows/harness.yml ] &&
    ! grep -Eq '^[[:space:]]*-[[:space:]]+run:[[:space:]]*sh[[:space:]]+harness/verify\.sh[[:space:]]*(#.*)?$' .github/workflows/harness.yml; then
    printf 'FAIL: .github/workflows/harness.yml must contain a run step for sh harness/verify.sh\n' >&2
    failed=1
fi
if [ -s .github/copilot-instructions.md ]; then
    for reference in AGENTS.md harness/WORKFLOW.md; do
        if ! grep -Fq "$reference" .github/copilot-instructions.md; then
            printf 'FAIL: .github/copilot-instructions.md must reference %s\n' "$reference" >&2
            failed=1
        fi
    done
    if ! grep -iq 'read and follow' .github/copilot-instructions.md; then
        printf 'FAIL: .github/copilot-instructions.md must instruct agents to read and follow the harness\n' >&2
        failed=1
    fi
fi

for role in architect design implementation integration orchestrator product qa review; do
    file="harness/roles/$role.md"
    if [ -s "$file" ]; then
        if ! grep -ixq "# $role role" "$file"; then
            printf 'FAIL: %s must have its role heading\n' "$file" >&2
            failed=1
        fi
        for reference in AGENTS.md harness/WORKFLOW.md; do
            if ! grep -Fq "$reference" "$file"; then
                printf 'FAIL: %s must reference %s\n' "$file" "$reference" >&2
                failed=1
            fi
        done
        if ! awk 'NF && !/^#/ && $0 !~ /^Follow AGENTS\.md and harness\/WORKFLOW\.md\.$/ { found = 1 }
            END { exit !found }' "$file"; then
            printf 'FAIL: %s must describe the role\n' "$file" >&2
            failed=1
        fi
    fi
done

references=$(mktemp "${TMPDIR:-/tmp}/harness-references.XXXXXX") || exit 1
trap 'rm -f "$references"' EXIT HUP INT TERM
set -- AGENTS.md CLAUDE.md README.md HARNESS-README.md .github/copilot-instructions.md harness/WORKFLOW.md harness/roles/*.md
for file do
    [ -f "$file" ] && [ -r "$file" ] || continue
    awk '
        function emit(kind, target) {
            print FILENAME "\t" FNR "\t" kind "\t" target
        }
        {
            line = $0
            # Markdown links are relative to the document, unlike harness path mentions.
            while (match(line, /\[[^]]*\]\([^ )]+([[:space:]]+[^)]*)?\)/)) {
                link = substr(line, RSTART, RLENGTH)
                sub(/^[^(]*\(/, "", link)
                sub(/\)$/, "", link)
                sub(/[[:space:]].*$/, "", link)
                emit("link", link)
                line = substr(line, 1, RSTART - 1) substr(line, RSTART + RLENGTH)
            }
            if (match(line, /^[[:space:]]*\[[^]]+\]:[[:space:]]*[^[:space:]]+/)) {
                link = substr(line, RSTART, RLENGTH)
                sub(/^[^:]*:[[:space:]]*/, "", link)
                emit("link", link)
                line = substr(line, RSTART + RLENGTH)
            }
            gsub(/[[:alpha:]][[:alnum:]+.-]*:\/\/[^[:space:]<>]*/, "", line)
            while (match(line, /harness\/([[:alnum:]_.-]+\/)*[[:alnum:]_.-]*|[[:alnum:]_.-]+(\/[[:alnum:]_.-]+)*\.md/)) {
                target = substr(line, RSTART, RLENGTH)
                sub(/[.,;]+$/, "", target)
                emit("root", target)
                line = substr(line, RSTART + RLENGTH)
            }
        }
    ' "$file" >> "$references" || {
        printf 'FAIL: could not scan references in %s\n' "$file" >&2
        failed=1
    }
done

tab=$(printf '\t')
while IFS="$tab" read -r source line kind target; do
    case $target in
        \#*|*://*|mailto:*|data:*|//*) continue ;;
    esac
    target=${target%%#*}
    target=${target%%\?*}
    [ -n "$target" ] || continue
    case $kind:$target in
        link:/*) path=".$target" ;;
        link:*) path="$(dirname "$source")/$target" ;;
        *) path=$target ;;
    esac
    if [ ! -e "$path" ]; then
        printf 'FAIL: %s:%s: missing reference: %s\n' "$source" "$line" "$target" >&2
        failed=1
    fi
done < "$references"

if [ "$failed" -ne 0 ]; then
    exit 1
fi
printf 'Harness checks passed.\n'
if [ "$run_tests" = yes ]; then
    sh harness/tests/verify-test.sh || exit 1
fi
