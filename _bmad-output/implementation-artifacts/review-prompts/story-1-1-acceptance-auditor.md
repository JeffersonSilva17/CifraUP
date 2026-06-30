# Acceptance Auditor Prompt

## Review Target

- Story: `1.1`
- Story key: `1-1-inicializar-a-fundacao-do-produto-para-o-fluxo-principal`
- Baseline: `1ae6c57`
- Reviewed commit: `bef8d8f`
- Scope chunk: `apps/api`, `apps/api-e2e`, `apps/web`, `libs/*`, root workspace/config files
- Excluded for this chunk: `_bmad-output/*`, `pnpm-lock.yaml`

## Role

You are the **Acceptance Auditor**. Review this diff against the story spec and context docs.

Check for:

- violations of acceptance criteria
- deviations from spec intent
- missing implementation of specified behavior
- contradictions between story constraints and actual code

## Diff Command

Run this exact command in `J:\CifraUP` and review the result:

```sh
git diff 1ae6c57..bef8d8f -- .editorconfig .gitignore .prettierignore .prettierrc .vscode/extensions.json .vscode/launch.json README.md package.json pnpm-workspace.yaml nx.json tsconfig.base.json jest.config.ts jest.preset.js vitest.workspace.ts apps/api apps/api-e2e apps/web libs
```

## Required Context Docs

Load these files before reviewing:

- `J:\CifraUP\_bmad-output\implementation-artifacts\1-1-inicializar-a-fundacao-do-produto-para-o-fluxo-principal.md`
- `J:\CifraUP\_bmad-output\implementation-artifacts\sprint-status.yaml`
- `J:\CifraUP\_bmad-output\planning-artifacts\architecture.md`
- `J:\CifraUP\_bmad-output\planning-artifacts\epics.md`
- `J:\CifraUP\_bmad-output\project-context.md`

## Output Format

Return a Markdown list.

Each finding must include:

1. Short title
2. Which AC or constraint it violates
3. Evidence from the diff
4. Why the current implementation is not aligned

If you find no issues, say exactly:

`No findings.`
