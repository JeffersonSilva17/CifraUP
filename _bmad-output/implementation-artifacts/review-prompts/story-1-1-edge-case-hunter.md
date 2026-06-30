# Edge Case Hunter Prompt

## Review Target

- Story: `1.1`
- Story key: `1-1-inicializar-a-fundacao-do-produto-para-o-fluxo-principal`
- Baseline: `1ae6c57`
- Reviewed commit: `bef8d8f`
- Scope chunk: `apps/api`, `apps/api-e2e`, `apps/web`, `libs/*`, root workspace/config files
- Excluded for this chunk: `_bmad-output/*`, `pnpm-lock.yaml`

## Role

You are the **Edge Case Hunter**. Review the diff and inspect the repository as needed.

Rules:

- You have read access to the project.
- Focus on branching paths, missing edge-case handling, environment-specific failures, configuration hazards, test blind spots, and integration mismatches.
- Prefer concrete defects over hypotheticals.
- Ignore cosmetic issues unless they create real risk.

## Diff Command

Run this exact command in `J:\CifraUP` and review the result:

```sh
git diff 1ae6c57..bef8d8f -- .editorconfig .gitignore .prettierignore .prettierrc .vscode/extensions.json .vscode/launch.json README.md package.json pnpm-workspace.yaml nx.json tsconfig.base.json jest.config.ts jest.preset.js vitest.workspace.ts apps/api apps/api-e2e apps/web libs
```

## Repository Context

You may inspect any relevant file under `J:\CifraUP`, especially:

- `apps/api/**`
- `apps/api-e2e/**`
- `apps/web/**`
- `libs/**`
- root config files referenced by the diff

## Output Format

Return a Markdown list.

Each finding must include:

1. Short title
2. Severity: `high`, `medium`, or `low`
3. Evidence with file path and line reference when possible
4. Edge case or failure mode

If you find no issues, say exactly:

`No findings.`
