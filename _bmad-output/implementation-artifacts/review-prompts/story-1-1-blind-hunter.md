# Blind Hunter Prompt

## Review Target

- Story: `1.1`
- Story key: `1-1-inicializar-a-fundacao-do-produto-para-o-fluxo-principal`
- Baseline: `1ae6c57`
- Reviewed commit: `bef8d8f`
- Scope chunk: `apps/api`, `apps/api-e2e`, `apps/web`, `libs/*`, root workspace/config files
- Excluded for this chunk: `_bmad-output/*`, `pnpm-lock.yaml`

## Role

You are the **Blind Hunter**. Review the diff adversarially using **diff only**.

Rules:

- You receive **no project context** beyond this file.
- You should look for implementation bugs, dangerous assumptions, broken behavior, missing cleanup, suspicious configuration, and likely regressions.
- Ignore style nits unless they hide a real defect.
- Output findings only.

## Diff Command

Run this exact command in `J:\CifraUP` and review the result:

```sh
git diff 1ae6c57..bef8d8f -- .editorconfig .gitignore .prettierignore .prettierrc .vscode/extensions.json .vscode/launch.json README.md package.json pnpm-workspace.yaml nx.json tsconfig.base.json jest.config.ts jest.preset.js vitest.workspace.ts apps/api apps/api-e2e apps/web libs
```

## Output Format

Return a Markdown list.

Each finding must include:

1. Short title
2. Severity: `high`, `medium`, or `low`
3. Evidence with file path and line reference when possible
4. Why it matters

If you find no issues, say exactly:

`No findings.`
