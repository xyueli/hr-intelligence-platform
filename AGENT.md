# Git & GitHub Version Control Rules

## 1. Repository Strategy

- Use Git for all project changes.
- GitHub is the remote source of truth.
- `main` must always remain stable and demonstrable.
- Use feature branches for development.
- Do not perform major development directly on `main`.

## 2. Branch Naming

Use the following conventions:

- `feature/<feature-name>` for new features.
- `fix/<issue-name>` for bug fixes.
- `refactor/<module-name>` for refactoring.
- `docs/<document-name>` for documentation changes.

Examples:

- `feature/design-system`
- `feature/hr-overview`
- `feature/recruitment`
- `feature/employee-portal`
- `feature/executive-dashboard`
- `fix/recruitment-funnel`

## 3. Commit Rules

- Create a Git commit after each meaningful, independently verifiable development task.
- Use Conventional Commits.
- Keep commits small and focused.
- Do not combine unrelated changes into one commit.
- Do not create meaningless commits just to increase commit frequency.
- Never amend or rewrite shared commits without user approval.

Examples:

- `feat: add HR overview dashboard`
- `fix: resolve candidate filtering issue`
- `style: improve dashboard card spacing`
- `refactor: extract shared table component`
- `docs: update database design`

## 4. Before Modifying Files

- Run `git status`.
- Check the current branch.
- Check for uncommitted user changes.
- Never overwrite or discard user changes without permission.
- Do not use destructive Git commands without explicit approval.

## 5. Before Committing

- Review `git diff` and `git diff --stat`.
- Run relevant tests and checks.
- Confirm that no secrets, credentials, personal data or generated build artifacts are included.
- Stage only files related to the current task.
- Never blindly use `git add .` if unrelated or sensitive files may be present.

## 6. Push and Pull Request

- Push the current feature branch after a verified task.
- Do not automatically merge feature branches into `main`.
- Prepare a Pull Request summary with:
  - What changed
  - Files affected
  - Tests executed
  - Screenshots
  - Known limitations
- Wait for user approval before merging into `main`.

## 7. Release Management

- Use Git tags for meaningful milestones.
- Example tags:
  - `v0.1.0-project-setup`
  - `v0.2.0-design-system`
  - `v0.3.0-application-shell`
- Do not create release tags for every small code change.

## 8. Safety

- Never commit `.env`, API keys, credentials or private data.
- Preserve existing user work.
- Never force-push without explicit permission.
- Never reset, clean or delete branches without explicit permission.
- Do not claim a commit or push succeeded unless the command result confirms success.
