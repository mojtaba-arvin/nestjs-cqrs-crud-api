# Bootstrap Baseline and Gateway Activation

## Adopted component sources

This repository's initial Bootstrap adoption was applied from the immutable Bootstrap v0.1.0-dev.19 source commit:

- Bootstrap repository: `mojtaba-arvin/github-repository-bootstrap`
- Initial Adoption source commit: `5a970416f0ad503f5f91aca231ab87ec5e30e6cb`
- Initial Adoption PR: [#5](https://github.com/mojtaba-arvin/nestjs-cqrs-crud-api/pull/5)
- Manifest status: `ADOPTED_EXISTING_REPOSITORY`

The Gateway child is a separate component and is pinned independently:

- Gateway repository: `mojtaba-arvin/github-agent-gateway`
- Gateway Skill version: `0.1.0-dev.39`
- Gateway child commit: `2c05d343d76b5b9e471a19e5457df49227f9c3e4`

Do not conflate the Bootstrap Initial Adoption source pin with the Gateway child pin or the Bootstrap self-adoption source. Each contract has its own immutable source identity.

## Installed files and ownership

- `bootstrap-manifest.json` records the adopted component versions, source commits, ownership, and verification state.
- `.github/agent-gateway.json`, `.github/agent-gateway-skill.json`, and `.github/agent-capabilities.md` define the Gateway child installation and routing contract.
- The public shared Skills catalog is `.agents/skills/README.md`.
- Repository-local instructions and stronger project/security controls take precedence over shared guidance.
- Future Bootstrap-managed changes must arrive through a read-only Preview followed by an exact-base, digest-bound, issue-linked pull request.

## Issue and pull-request conventions

Human-authored GitHub Issues follow the format documented in [CONTRIBUTING.md](../../CONTRIBUTING.md):

`<type>(<scope>): <short, clear description>`

Every non-trivial pull request must link its tracking Issue and describe its validation evidence.

## Gateway task execution boundary

The adopted `.github/agent-policy.json` intentionally keeps `trusted_actor_ids` empty. The `inspect`, `test`, and `build` task types are declared, but no actor is authorized to execute Task-v1 until the repository owner approves a separate reviewed change to the trusted-actor allowlist.

This adoption did not change repository settings, secrets, branch protections, collaborators, App installations, or credentials. Do not infer that installing the workflow authorizes arbitrary actors to run it.

## Future Template Updates

Existing-adopter Template Update is separate from Initial Adoption and Self-adoption. The current Gateway contract uses the immutable Bootstrap dev39 Template Update source commit `855b8b796a7ecb782570266475470bb7037714dc`. An existing-PR update must bind the exact open PR, tracking Issue, head branch/SHA, destination base, and plan digest. It updates that PR branch in place and must preserve destination-owned files such as this document.

A Template Update never writes directly to the default branch, force-updates a ref, or creates a second PR when an exact existing-PR binding is supplied.
