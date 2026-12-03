# Run snapshot

- repo: vadymsemchukaccenture/todo-react
- base branch: main
- base commit: 11d197b16726806a17f43df92ea10944e2e4de7a
- work branch: sdlc/run/c20e0c35-574e-4535-bcb3-e0cda501eca6
- stack: node
- test command: (none declared; the target repo can declare one in .sdlc/project.yaml) (run from `app/`)
- target repo is checked out under `app/`; SDLC artefacts go to `sdlc/`
- design paths are relative to the target repo: `app/` + path in the work dir (read_file accepts both)

## Project commands

- no setup declared: dependencies are NOT installed and tooling may be missing. Do not spend turns hunting for a linter or test runner; say in your report that you could not verify.
- build/lint gate run by the pipeline after each Coder pass: none declared

## Files
- app/.editorconfig
- app/.eslintrc.cjs
- app/.github/CODEOWNERS
- app/.github/ISSUE_TEMPLATE/bug.yml
- app/.github/ISSUE_TEMPLATE/config.yml
- app/.github/PULL_REQUEST_TEMPLATE.md
- app/.github/workflows/auto-merge.yml
- app/.github/workflows/deploy.yml
- app/.gitignore
- app/.nvmrc
- app/CODE_OF_CONDUCT.md
- app/CONTRIBUTING.md
- app/LICENSE
- app/README.md
- app/REVIEWING.md
- app/SECURITY.md
- app/index.html
- app/package.json
- app/public/vite.svg
- app/src/App.jsx
- app/src/App.test.jsx
- app/src/components/FilterButton.jsx
- app/src/components/Form.jsx
- app/src/components/Todo.jsx
- app/src/index.css
- app/src/main.jsx
- app/src/test/setup.js
- app/vite.config.js
- app/yarn.lock
