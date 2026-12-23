# OpenAI local MCP approval — draft, not sent

## Intended architecture

The user preinstalls Kujo. A plugin on a supported local-capable client would invoke a native Kujo Ability MCP server over stdio. The plugin would download no runtime and require no Node, npm, Git, GitHub account, API key, developer mode, tunnel or user hosting.

**Implementation caveat:** this is the requested architecture, not today's working package. The legacy stdio adapter uses Node and review setup uses Git. An experimental compiled native adapter now runs the real `kujo run` provider contract without Node/Git and with durable receipts. The native bundle now profiles plain projects without Git and has Windows x64 execution evidence. Final plugin distribution, host folder confinement and live-host onboarding remain prerequisites; OpenAI approval alone does not verify them.

## Requested capability

The [desktop-only submission guide](https://developers.openai.com/plugins/deploy/desktop-only) limits local MCP submissions to approved partners. The publisher should verify identity and share the organization ID privately with its OpenAI representative to request allowlisting.

Please confirm our organization’s eligibility and enable local MCP submissions for our verified publisher organization. Can a public Plugin Directory package for supported ChatGPT Desktop/local clients launch a user-preinstalled native stdio MCP executable, without provisioning it? If so, which client/platform versions, executable path configuration, selected-folder permission mechanism, signing and review evidence are required? What happens when the executable is absent or incompatible, and can a native diagnostic be packaged with it?

## Security model to verify

User-controlled trusted installation; no silent bootstrap; deterministic safe executable discovery; explicit version/capability checks; least-privilege selected-project access enforced by the host/runtime; canonical Ability approvals and receipts in addition to host confirmation. A selected path or MCP roots notification alone is not authorization or an OS sandbox. Web/mobile local access is not claimed.

## Documentation basis

The [official packaging guide](https://developers.openai.com/plugins/build/plugins), accessed 2026-10-01, documents public HTTPS submission and directs local MCP cases to an OpenAI contact. Local marketplaces are separate from the universal public directory. The [submission guide](https://developers.openai.com/plugins/deploy/submission), accessed the same day, defines metadata, reviewer cases and walkthrough requirements. No public local exception or account-specific entitlement has been verified.

## Optional future enhancement

Automatic native-runtime provisioning only if explicitly supported and approved later. It is outside this release. No request has been sent, deployment made or plugin submitted.
