# Contributing

## GitHub Issue title convention

Human-authored GitHub Issues must use the following format:

`<type>(<scope>): <short, clear description>`

- type must be one of `feat`, `fix`, `chore`, `docs`, `test`, `refactor`, `ci`, `build`, `security`, `perf`, and `enhancement`; choose the type that best describes the requested work.
- scope must be concise lowercase kebab-case and identify the affected subsystem.
- The description should be short, specific, and action-oriented.
- Do not use vague summaries such as `updates`, `misc`, or `work`.

Examples:

- `feat(customer): add customer search endpoint`
- `fix(prisma): handle missing customer record`
- `chore(governance): define issue title convention`

This policy applies to new human-authored Issues. Existing historical Issue titles are not renamed. Machine-generated integration requests may use their documented reserved transport titles.

## Pull requests

- Link each pull request to its tracking Issue.
- Describe the behavior and files changed.
- Preserve existing application behavior unless the Issue explicitly authorizes a behavior change.
- Run the relevant tests before requesting review.
