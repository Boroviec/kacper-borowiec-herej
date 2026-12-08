# Room

This worktree contains the development harness integration only. No application
stack, application setup, or application test command is present yet.

## Development harness

The harness was installed from
`/Users/kacperborowiec-herej/orca/projects/harness` at source commit
`9152b53b6deff5332d025ff1e0aaecf583cb3b56`. See
[HARNESS-README.md](HARNESS-README.md) for its contract and limitations.
The pilot results there describe the source harness, not this Room integration.

Read [AGENTS.md](AGENTS.md) and [harness/WORKFLOW.md](harness/WORKFLOW.md).
Codex uses the AGENTS instruction entry point; Copilot also has
`.github/copilot-instructions.md`, and `CLAUDE.md` imports the same contract.
Adapter presence does not prove a provider automatically loaded instructions.

Run from the repository root:

```sh
sh harness/verify.sh
```

This checks the harness and runs its verifier regression cases. It does not test
application functionality, enforce read-only permissions, or prove that remote
CI ran. Actual independent workers require runtime orchestration. No automatic
merge or deployment is enabled by this integration.
