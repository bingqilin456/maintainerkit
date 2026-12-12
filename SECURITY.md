# Security Policy

## Supported versions

Security fixes are provided for the current `0.2.x` release line. This statement
does not promise a support period for future versions.

## Reporting a vulnerability

Use the repository's **Security** tab and select **Report a vulnerability** to send a private report. If private reporting is unavailable, open a minimal public issue asking for a private contact channel; do not include exploit details, tokens, private repository data, or full logs.

Please include:

- the affected version or commit;
- a short reproduction;
- the security impact;
- whether credentials or private data could be exposed;
- any suggested mitigation.

## Scope and threat model

MaintainerKit is read-only toward the target repository. It reads GitHub issue data and repository evidence, then optionally sends selected material to the configured OpenAI-compatible endpoint.

Relevant security areas include:

- credential leakage through output, logs, fixtures, or committed files;
- prompt injection or unsafe handling of untrusted issue and repository content;
- over-broad GitHub token permissions;
- unexpected writes to the target repository;
- disclosure caused by sending private data to the configured model provider.

Use a least-privilege, read-only GitHub token. Do not use `--evidence-only` as a guarantee of network isolation: it still contacts GitHub. It only skips the OpenAI API request.

Model quality mistakes, such as a weak summary or an incorrect suggested next step, are not security vulnerabilities unless they expose data or create a security impact.
